import type { CaseResult } from "@unravel/domain";
import { createJudgeCore, installJudgeWorker } from "./core";
import { runCases } from "./runner";
import { judgeWorkerHeaders, judgeWorkerSource } from "./worker-source";

const core = createJudgeCore();

describe("채점 코어", () => {
  it("solution을 불러 결과를 정렬된 JSON으로 돌려준다", () => {
    const result = core.run({
      code: "function solution(a, b) { return { b, a }; }",
      entry: "solution",
      args: [1, 2],
    });
    expect(result).toMatchObject({ ok: true, actual: '{"a":1,"b":2}' });
  });

  it("console.log는 따로 모으고, 너무 많으면 자른다", () => {
    const result = core.run({
      code: "function solution() { for (let i = 0; i < 50; i++) console.log('줄', i); return 1; }",
      entry: "solution",
      args: [],
    });
    expect(result.logs).toHaveLength(20);
    expect(result.logs[0]).toBe("줄 0");
  });

  it("함수가 없거나 예외가 나면 실패로 알려 준다", () => {
    expect(core.run({ code: "const x = 1;", entry: "solution", args: [] })).toMatchObject({
      ok: false,
    });
    expect(
      core.run({
        code: "function solution() { throw new RangeError('범위') }",
        entry: "solution",
        args: [],
      }),
    ).toMatchObject({
      ok: false,
      message: "RangeError: 범위",
    });
    expect(core.run({ code: "function solution( {", entry: "solution", args: [] })).toMatchObject({
      ok: false,
    });
  });

  it("인자를 복사해 넘겨 사례끼리 영향을 주지 않는다", () => {
    const args = [[3, 1, 2]];
    core.run({ code: "function solution(a) { a.sort(); return a; }", entry: "solution", args });
    expect(args[0]).toEqual([3, 1, 2]);
  });

  it("함수 이름에 코드를 끼워 넣을 수 없다", () => {
    expect(core.run({ code: "", entry: "x; globalThis.hacked = 1; x", args: [] })).toMatchObject({
      ok: false,
      message: "Error: 잘못된 함수 이름입니다.",
    });
  });
});

describe("워커 파일", () => {
  it("문자열로 내보낸 워커가 스스로 동작한다(바깥 참조 없음)", () => {
    const posted: unknown[] = [];
    const scope: {
      onmessage: ((event: { data: unknown }) => void) | null;
      postMessage: (m: unknown) => void;
      fetch?: unknown;
    } = {
      onmessage: null,
      postMessage: (m) => posted.push(m),
      fetch: () => "network",
    };
    new Function("self", judgeWorkerSource())(scope);
    expect(scope.fetch).toBeUndefined();
    scope.onmessage?.({
      data: { code: "function solution(n) { return n * 2 }", entry: "solution", args: [21] },
    });
    expect(posted[0]).toMatchObject({ ok: true, actual: "42" });
    scope.onmessage?.({ data: { code: 1 } });
    expect(posted[1]).toMatchObject({ ok: false, message: "잘못된 요청입니다." });
  });

  it("워커 응답 CSP는 네트워크를 막는다", () => {
    expect(judgeWorkerHeaders["Content-Security-Policy"]).toContain("connect-src 'none'");
    expect(judgeWorkerHeaders["Content-Security-Policy"]).toContain("default-src 'none'");
  });
});

type FakeWorker = {
  terminated: boolean;
  onmessage: ((event: MessageEvent) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage: (message: unknown) => void;
  terminate: () => void;
};

/** Node 24에는 전역 ErrorEvent가 없어 워커 오류 이벤트를 직접 만든다. */
class FakeErrorEvent extends Event implements ErrorEvent {
  readonly message: string;
  readonly filename = "";
  readonly lineno = 0;
  readonly colno = 0;
  readonly error: unknown = null;
  constructor(message: string) {
    super("error");
    this.message = message;
  }
}

/** 진짜 Worker 대신 같은 코어를 비동기로 부르는 가짜 워커 */
function fakeWorker({ hang = false } = {}) {
  const scope: {
    onmessage: ((event: { data: unknown }) => void) | null;
    postMessage: (m: unknown) => void;
  } = {
    onmessage: null,
    postMessage: () => {},
  };
  installJudgeWorker(scope, createJudgeCore());
  const worker: FakeWorker = {
    terminated: false,
    onmessage: null,
    onerror: null,
    postMessage(message: unknown) {
      if (hang) return;
      scope.postMessage = (reply) =>
        setTimeout(() => worker.onmessage?.(new MessageEvent("message", { data: reply })), 0);
      scope.onmessage?.({ data: message });
    },
    terminate() {
      worker.terminated = true;
    },
  };
  return worker;
}

describe("실행기", () => {
  it("사례마다 결과를 내고 기대값과 비교한다", async () => {
    const seen: CaseResult[] = [];
    const results = await runCases({
      code: "function solution(a, b) { return a + b }",
      cases: [
        { args: [1, 2], expected: 3 },
        { args: [2, 2], expected: 5 },
      ],
      createWorker: () => fakeWorker(),
      onCase: (_i, r) => seen.push(r),
    });
    expect(results.map((r) => r.status)).toEqual(["passed", "failed"]);
    expect(results[1]?.actual).toBe("4");
    expect(seen).toHaveLength(2);
  });

  it("응답이 없으면 시간 초과로 끝내고 다음 사례는 새 워커에서 돌린다", async () => {
    const created: FakeWorker[] = [];
    const results = await runCases({
      code: "function solution(n) { return n }",
      cases: [
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
      ],
      timeoutMs: 30,
      createWorker: () => {
        const worker = fakeWorker({ hang: created.length === 0 });
        created.push(worker);
        return worker;
      },
    });
    expect(results.map((r) => r.status)).toEqual(["timeout", "passed"]);
    expect(created[0]?.terminated).toBe(true);
    expect(created).toHaveLength(2);
  });
  it("사용자 코드 예외는 오류로, 읽을 수 없는 응답과 워커 오류도 오류로 알려 준다", async () => {
    const thrown = await runCases({
      code: "function solution() { throw new Error('엉킴') }",
      cases: [{ args: [], expected: 1 }],
      createWorker: () => fakeWorker(),
    });
    expect(thrown[0]).toMatchObject({ status: "error", message: expect.stringContaining("엉킴") });

    // 워커가 모르는 모양으로 답하면 채점기 응답을 읽지 못했다고 알린다.
    const garbled = await runCases({
      code: "function solution() { return 1 }",
      cases: [{ args: [], expected: 1 }],
      createWorker: () => {
        const worker: FakeWorker = {
          terminated: false,
          onmessage: null,
          onerror: null,
          postMessage: () =>
            setTimeout(() => worker.onmessage?.(new MessageEvent("message", { data: "?" })), 0),
          terminate: () => {
            worker.terminated = true;
          },
        };
        return worker;
      },
    });
    expect(garbled[0]).toMatchObject({
      status: "error",
      message: "채점기 응답을 읽지 못했습니다.",
    });

    // 워커 자체 오류(문법 오류 등)는 워커를 끝내고 다음 사례는 새 워커에서 돌린다.
    const created: FakeWorker[] = [];
    const crashed = await runCases({
      code: "function solution(n) { return n }",
      cases: [
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
      ],
      createWorker: () => {
        const broken = created.length === 0;
        const worker: FakeWorker = broken
          ? {
              terminated: false,
              onmessage: null,
              onerror: null,
              postMessage: () => setTimeout(() => worker.onerror?.(new FakeErrorEvent("")), 0),
              terminate: () => {
                worker.terminated = true;
              },
            }
          : fakeWorker();
        created.push(worker);
        return worker;
      },
    });
    expect(crashed.map((r) => r.status)).toEqual(["error", "passed"]);
    expect(crashed[0]?.message).toBe("실행 중 오류가 났습니다.");
    expect(created[0]?.terminated).toBe(true);
  });

  it("취소 신호가 오면 남은 사례를 돌리지 않는다", async () => {
    const controller = new AbortController();
    const results = await runCases({
      code: "function solution(n) { return n }",
      cases: [
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
      ],
      createWorker: () => fakeWorker(),
      signal: controller.signal,
      onCase: () => controller.abort(),
    });
    expect(results).toHaveLength(1);
  });
});
