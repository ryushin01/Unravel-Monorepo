// 채점 워커 안에서 도는 코드입니다. 사용자 코드를 실행하고 결과를 글자로 돌려줍니다.
// 이 파일의 두 함수는 .toString()으로 글자가 되어 워커 파일로 나갑니다(worker-source.ts).
// 그래서 함수 바깥의 어떤 것도 참조하면 안 됩니다(가져오기·파일 수준 상수 금지). 필요한 것은 모두 함수 안에 둡니다.

// 워커에 보내는 요청입니다: 사용자 코드, 부를 함수 이름, 넘길 인자.
export type WorkerRequest = {
  code: string;
  entry: string;
  args: unknown[];
};

// 워커가 돌려주는 응답입니다. 성공이면 돌려준 값(글자), 실패면 오류 문구가 옵니다.
export type WorkerResponse =
  | { ok: true; actual: string; logs: string[]; durationMs: number }
  | { ok: false; message: string; logs: string[]; durationMs: number };

// 채점 핵심 기능의 모양입니다.
export type JudgeCore = {
  stringify: (value: unknown) => string;
  run: (request: WorkerRequest) => WorkerResponse;
};

// 채점 핵심 기능을 만듭니다. 테스트에서는 워커 없이 이 함수를 바로 불러 확인합니다.
export function createJudgeCore(): JudgeCore {
  // console.log는 20줄까지, 글자는 500자까지만 남깁니다. 무한히 찍어 브라우저가 멈추는 것을 막습니다.
  const MAX_LOGS = 20;
  const MAX_TEXT = 500;

  // 값을 비교할 수 있는 글자로 바꿉니다. 객체는 키를 정렬해, 키 순서가 달라도 같은 값이면 같은 글자가 됩니다.
  function stringify(value: unknown): string {
    // JSON.stringify가 다루지 못하는 값(undefined, NaN·Infinity, 함수, BigInt)을 먼저 처리합니다.
    if (value === undefined) return "undefined";
    if (typeof value === "number" && !Number.isFinite(value)) return String(value);
    if (typeof value === "function") return "[function]";
    if (typeof value === "bigint") return `${String(value)}n`;
    // 글자·숫자·불리언·null은 JSON 그대로 적습니다.
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    // 배열은 원소마다 다시 이 함수를 부릅니다(재귀).
    if (Array.isArray(value)) return `[${value.map(stringify).join(",")}]`;
    // 객체는 값이 undefined인 키를 빼고 키 이름순으로 정렬합니다.
    const keys = Object.keys(value)
      .filter((k) => (value as Record<string, unknown>)[k] !== undefined)
      .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stringify((value as Record<string, unknown>)[k])}`).join(",")}}`;
  }

  // 너무 긴 글자는 잘라 냅니다.
  function clip(text: string) {
    return text.length > MAX_TEXT ? `${text.slice(0, MAX_TEXT)}…` : text;
  }

  // 사용자 코드를 실행합니다.
  function run(request: WorkerRequest): WorkerResponse {
    const logs: string[] = [];
    // 사용자 코드의 console.log 등을 가로채 기록합니다.
    const write = (...parts: unknown[]) => {
      if (logs.length < MAX_LOGS) {
        logs.push(clip(parts.map((p) => (typeof p === "string" ? p : stringify(p))).join(" ")));
      }
    };
    // 사용자 코드에 넘겨줄 가짜 console입니다.
    const sandboxConsole = { log: write, info: write, warn: write, error: write, debug: write };
    // 걸린 시간을 재기 시작합니다.
    const started = performance.now();
    try {
      // 함수 이름에 코드가 섞여 들어오지 못하게, 이름으로 쓸 수 있는 글자인지 확인합니다.
      if (!/^[A-Za-z_$][\w$]*$/.test(request.entry)) throw new Error("잘못된 함수 이름입니다.");
      // new Function은 글자를 함수로 만듭니다. 사용자 코드 뒤에 "solution이 함수면 돌려줘"를 붙여 그 함수를 꺼냅니다.
      // 이렇게 글자를 실행하는 일은 위험해서, 격리된 워커(네트워크·저장소 차단) 안에서만 합니다. 서버에서는 절대 하지 않습니다.
      const factory = new Function(
        "console",
        `"use strict";\n${request.code}\n;return typeof ${request.entry} === "function" ? ${request.entry} : undefined;`,
      );
      // 가짜 console을 넘겨 실행합니다.
      const fn: unknown = factory(sandboxConsole);
      if (typeof fn !== "function") {
        throw new Error(
          `${request.entry} 함수를 찾지 못했습니다. function ${request.entry}(...) { } 형태로 작성해 주세요.`,
        );
      }
      // 인자를 깊은 복사(structuredClone)해서 넘깁니다. 사용자 코드가 인자를 고쳐도 다음 사례에 영향이 없습니다.
      const value: unknown = fn(...structuredClone(request.args));
      return {
        ok: true,
        actual: clip(stringify(value)),
        logs,
        durationMs: performance.now() - started,
      };
      // 사용자 코드가 던진 오류를 문구로 바꿔 돌려줍니다.
    } catch (error) {
      const message = error instanceof Error ? `${error.name}: ${error.message}` : stringify(error);
      return { ok: false, message: clip(message), logs, durationMs: performance.now() - started };
    }
  }

  return { stringify, run };
}

// 워커가 시작될 때 한 번 실행됩니다. 위험한 기능을 지우고 메시지를 받을 준비를 합니다.
export function installJudgeWorker(
  scope: {
    onmessage: ((event: { data: unknown }) => void) | null;
    postMessage: (message: unknown) => void;
  },
  core: JudgeCore,
) {
  // 네트워크, 저장소, 다른 스크립트·워커를 만드는 기능의 이름입니다.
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
  // 이 기능들을 undefined로 덮고 다시 바꾸지 못하게 잠급니다.
  for (const name of blocked) {
    try {
      Object.defineProperty(scope, name, {
        value: undefined,
        configurable: false,
        writable: false,
      });
    } catch {
      // 지울 수 없는 속성이 있어도, 워커 응답의 CSP(connect-src 'none')가 네트워크를 막습니다(두 겹).
    }
  }
  // 화면에서 메시지가 오면 실행됩니다.
  scope.onmessage = (event) => {
    // 메시지의 모양을 확인합니다. 워커 안은 타입 검사가 닿지 않는 경계라서 직접 확인합니다.
    const data = event.data as { code?: unknown; entry?: unknown; args?: unknown };
    if (
      typeof data.code !== "string" ||
      typeof data.entry !== "string" ||
      !Array.isArray(data.args)
    ) {
      scope.postMessage({ ok: false, message: "잘못된 요청입니다.", logs: [], durationMs: 0 });
      return;
    }
    // 사용자 코드를 실행하고 결과를 화면으로 돌려보냅니다.
    scope.postMessage(core.run({ code: data.code, entry: data.entry, args: data.args }));
  };
}
