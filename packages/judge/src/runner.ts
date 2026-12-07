// 화면 쪽에서 채점을 진행하는 코드입니다. 사례마다 워커에 코드를 보내고, 결과를 기대값과 견줍니다.
import { type CaseResult, stableStringify, type TestCase } from "@unravel/domain";
import { match } from "ts-pattern";
import type { WorkerResponse } from "./core";

// 사례 하나의 기본 시간 제한입니다(2초). 숫자 사이의 _는 읽기 쉽게 끊어 적는 표시입니다.
export const DEFAULT_CASE_TIMEOUT_MS = 2_000;

// 워커에서 우리가 쓰는 기능만 적은 타입입니다. 테스트에서 가짜 워커를 넣을 수 있습니다.
type WorkerLike = {
  postMessage: (message: unknown) => void;
  terminate: () => void;
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
};

// runCases에 넘기는 값입니다.
export type RunOptions = {
  code: string;
  cases: TestCase[];
  // 부를 함수 이름입니다. 기본은 solution입니다.
  entry?: string;
  timeoutMs?: number;
  // 테스트에서 가짜 워커를 넣을 때 씁니다.
  createWorker?: () => WorkerLike;
  // 사례 하나가 끝날 때마다 불립니다. 화면이 진행 상황을 그릴 때 씁니다.
  onCase?: (index: number, result: CaseResult) => void;
  // 중간에 멈출 때 쓰는 신호입니다.
  signal?: AbortSignal;
};

// 진짜 워커를 만듭니다. 스크립트는 같은 사이트의 /judge/worker.js에서 가져옵니다.
const defaultWorker = (): WorkerLike => new Worker("/judge/worker.js", { name: "unravel-judge" });

// 워커가 보낸 값이 약속한 모양인지 확인합니다. "value is WorkerResponse"는 true일 때 TypeScript가 그 타입으로 알게 합니다.
function isWorkerResponse(value: unknown): value is WorkerResponse {
  return typeof value === "object" && value !== null && "ok" in value && "logs" in value;
}

// 사례마다 워커에 코드를 보내 실행합니다. 서버는 사용자 코드를 실행하지 않습니다.
// 정해진 시간 안에 답이 없으면 워커를 끝내고(무한 반복 대비) 다음 사례는 새 워커에서 돌립니다.
export async function runCases(options: RunOptions): Promise<CaseResult[]> {
  const { code, cases, entry = "solution", timeoutMs = DEFAULT_CASE_TIMEOUT_MS } = options;
  // 워커를 만드는 함수입니다. 따로 주지 않으면 진짜 워커를 씁니다.
  const create = options.createWorker ?? defaultWorker;
  const results: CaseResult[] = [];
  // 지금 쓰는 워커입니다. 시간 초과로 끝냈으면 null이 됩니다.
  let worker: WorkerLike | null = null;

  try {
    // entries()는 [순서, 값] 쌍을 줍니다.
    for (const [index, testCase] of cases.entries()) {
      // 멈추라는 신호가 왔으면 남은 사례를 돌리지 않습니다.
      if (options.signal?.aborted) break;
      // 워커가 없을 때만 새로 만듭니다(??=). 정상일 때는 같은 워커를 계속 써서 빠릅니다.
      worker ??= create();
      const current: WorkerLike = worker;
      // 사례 하나의 결과를 기다립니다. 응답·오류·시간 초과 가운데 먼저 온 것으로 결정됩니다.
      const result = await new Promise<CaseResult>((resolve) => {
        // 시간 제한이 지나면 워커를 강제로 끝냅니다. 무한 반복에 빠진 코드는 스스로 멈추지 못하기 때문입니다.
        const timer = setTimeout(() => {
          current.terminate();
          worker = null;
          resolve({
            status: "timeout",
            message: `${timeoutMs / 1000}초 안에 끝나지 않았습니다.`,
            durationMs: timeoutMs,
            logs: [],
          });
        }, timeoutMs);
        // 워커가 답을 보냈을 때입니다.
        current.onmessage = (event) => {
          // 시간 초과 예약을 취소합니다.
          clearTimeout(timer);
          const data: unknown = event.data;
          // 모양이 틀린 응답은 오류로 처리합니다.
          if (!isWorkerResponse(data)) {
            resolve({
              status: "error",
              message: "채점기 응답을 읽지 못했습니다.",
              durationMs: 0,
              logs: [],
            });
            return;
          }
          resolve(
            // 실패면 오류로, 성공이면 돌려준 값을 기대값과 견주어 통과·실패를 정합니다.
            // match(...).exhaustive()는 경우를 하나라도 빠뜨리면 타입 오류로 알려 줍니다.
            match(data)
              .with(
                { ok: false },
                (failure): CaseResult => ({
                  status: "error",
                  message: failure.message,
                  durationMs: failure.durationMs,
                  logs: failure.logs,
                }),
              )
              .with(
                { ok: true },
                (success): CaseResult => ({
                  status:
                    success.actual === stableStringify(testCase.expected) ? "passed" : "failed",
                  actual: success.actual,
                  durationMs: success.durationMs,
                  logs: success.logs,
                }),
              )
              .exhaustive(),
          );
        };
        // 워커 자체에서 오류가 났을 때입니다(스크립트를 못 불러온 경우 등). 워커를 끝내고 다음 사례는 새 워커로 돌립니다.
        current.onerror = (event) => {
          clearTimeout(timer);
          event.preventDefault?.();
          current.terminate();
          worker = null;
          resolve({
            status: "error",
            message: event.message || "실행 중 오류가 났습니다.",
            durationMs: 0,
            logs: [],
          });
        };
        // 이제 워커에 요청을 보냅니다. 위에서 응답을 받을 준비를 먼저 해 두었습니다.
        current.postMessage({ code, entry, args: testCase.args });
      });
      results.push(result);
      // 화면에 "이 사례가 끝났다"고 알립니다.
      options.onCase?.(index, result);
    }
  } finally {
    // 끝나거나 중간에 오류가 나도 워커는 꼭 정리합니다(finally).
    worker?.terminate();
  }
  return results;
}
