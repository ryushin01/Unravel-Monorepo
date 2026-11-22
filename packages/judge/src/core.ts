// 채점 워커 안에서 도는 코드. 워커 파일로 그대로 문자열이 되어 나가므로(worker-source.ts)
// 이 함수 바깥의 어떤 것도 참조하면 안 된다(가져오기·전역 상수 금지).

export type WorkerRequest = {
  code: string;
  entry: string;
  args: unknown[];
};

export type WorkerResponse =
  | { ok: true; actual: string; logs: string[]; durationMs: number }
  | { ok: false; message: string; logs: string[]; durationMs: number };

export type JudgeCore = {
  stringify: (value: unknown) => string;
  run: (request: WorkerRequest) => WorkerResponse;
};

export function createJudgeCore(): JudgeCore {
  const MAX_LOGS = 20;
  const MAX_TEXT = 500;

  function stringify(value: unknown): string {
    if (value === undefined) return "undefined";
    if (typeof value === "number" && !Number.isFinite(value)) return String(value);
    if (typeof value === "function") return "[function]";
    if (typeof value === "bigint") return `${String(value)}n`;
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(stringify).join(",")}]`;
    const keys = Object.keys(value)
      .filter((k) => (value as Record<string, unknown>)[k] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stringify((value as Record<string, unknown>)[k])}`).join(",")}}`;
  }

  function clip(text: string) {
    return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text;
  }

  function run(request: WorkerRequest): WorkerResponse {
    const logs: string[] = [];
    const write = (...parts: unknown[]) => {
      if (logs.length < MAX_LOGS) {
        logs.push(clip(parts.map((p) => (typeof p === "string" ? p : stringify(p))).join(" ")));
      }
    };
    const sandboxConsole = { log: write, info: write, warn: write, error: write, debug: write };
    const started = performance.now();
    try {
      if (!/^[A-Za-z_$][\w$]*$/.test(request.entry)) throw new Error("잘못된 함수 이름입니다.");
      const factory = new Function(
        "console",
        `"use strict";\n${request.code}\n;return typeof ${request.entry} === "function" ? ${request.entry} : undefined;`,
      );
      const fn: unknown = factory(sandboxConsole);
      if (typeof fn !== "function") {
        throw new Error(
          `${request.entry} 함수를 찾지 못했습니다. function ${request.entry}(...) { } 형태로 작성해 주세요.`,
        );
      }
      const value: unknown = fn(...structuredClone(request.args));
      return {
        ok: true,
        actual: clip(stringify(value)),
        logs,
        durationMs: performance.now() - started,
      };
    } catch (error) {
      const message = error instanceof Error ? `${error.name}: ${error.message}` : stringify(error);
      return { ok: false, message: clip(message), logs, durationMs: performance.now() - started };
    }
  }

  return { stringify, run };
}

/** 워커 전역에서 네트워크·저장소·다른 워커를 만드는 기능을 지우고 메시지를 받는다. */
export function installJudgeWorker(
  scope: {
    onmessage: ((event: { data: unknown }) => void) | null;
    postMessage: (message: unknown) => void;
  },
  core: JudgeCore,
) {
  const blocked = [
    "fetch",
    "XMLHttpRequest",
    "WebSocket",
    "EventSource",
    "importScripts",
    "indexedDB",
    "caches",
    "BroadcastChannel",
    "Worker",
    "SharedWorker",
    "WebTransport",
  ];
  for (const name of blocked) {
    try {
      Object.defineProperty(scope, name, {
        value: undefined,
        configurable: false,
        writable: false,
      });
    } catch {
      // 지울 수 없는 속성이면 CSP(connect-src 'none')가 막는다.
    }
  }
  scope.onmessage = (event) => {
    const data = event.data as { code?: unknown; entry?: unknown; args?: unknown };
    if (
      typeof data.code !== "string" ||
      typeof data.entry !== "string" ||
      !Array.isArray(data.args)
    ) {
      scope.postMessage({ ok: false, message: "잘못된 요청입니다.", logs: [], durationMs: 0 });
      return;
    }
    scope.postMessage(core.run({ code: data.code, entry: data.entry, args: data.args }));
  };
}
