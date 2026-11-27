import { type CaseResult, stableStringify, type TestCase } from "@unravel/domain";
import { match } from "ts-pattern";
import type { WorkerResponse } from "./core";

export const DEFAULT_CASE_TIMEOUT_MS = 2_000;

type WorkerLike = {
  postMessage: (message: unknown) => void;
  terminate: () => void;
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
};

export type RunOptions = {
  code: string;
  cases: TestCase[];
  entry?: string;
  timeoutMs?: number;
  /** 테스트에서 가짜 워커를 넣을 때 쓴다. */
  createWorker?: () => WorkerLike;
  onCase?: (index: number, result: CaseResult) => void;
  signal?: AbortSignal;
};

const defaultWorker = (): WorkerLike => new Worker("/judge/worker.js", { name: "unravel-judge" });

function isWorkerResponse(value: unknown): value is WorkerResponse {
  return typeof value === "object" && value !== null && "ok" in value && "logs" in value;
}

/**
 * 사례마다 워커에 코드를 보내 실행한다. 정해진 시간 안에 답이 없으면 워커를 끝내고(무한 반복 대비)
 * 다음 사례는 새 워커에서 돌린다. 서버는 사용자 코드를 실행하지 않는다.
 */
export async function runCases(options: RunOptions): Promise<CaseResult[]> {
  const { code, cases, entry = "solution", timeoutMs = DEFAULT_CASE_TIMEOUT_MS } = options;
  const create = options.createWorker ?? defaultWorker;
  const results: CaseResult[] = [];
  let worker: WorkerLike | null = null;

  try {
    for (const [index, testCase] of cases.entries()) {
      if (options.signal?.aborted) break;
      worker ??= create();
      const current: WorkerLike = worker;
      const result = await new Promise<CaseResult>((resolve) => {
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
        current.onmessage = (event) => {
          clearTimeout(timer);
          const data: unknown = event.data;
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
        current.postMessage({ code, entry, args: testCase.args });
      });
      results.push(result);
      options.onCase?.(index, result);
    }
  } finally {
    worker?.terminate();
  }
  return results;
}
