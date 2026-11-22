import { createJudgeCore, installJudgeWorker } from "./core";

/** /judge/worker.js로 내보낼 워커 코드 */
export function judgeWorkerSource(): string {
  return `"use strict";\n(${installJudgeWorker.toString()})(self, (${createJudgeCore.toString()})());\n`;
}

/**
 * 워커 응답에만 붙이는 CSP. 사용자 코드를 new Function으로 실행해야 해서 'unsafe-eval'을 허용하는 대신
 * 네트워크(connect-src)와 다른 스크립트 불러오기를 모두 막는다. 워커는 DOM·쿠키·localStorage에 닿지 못한다.
 */
export const judgeWorkerHeaders: Record<string, string> = {
  "Content-Type": "text/javascript; charset=utf-8",
  "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "public, max-age=3600",
};
