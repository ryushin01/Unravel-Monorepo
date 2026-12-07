// 채점 워커의 스크립트 글자와, 그 응답에 붙일 헤더를 만듭니다.
import { createJudgeCore, installJudgeWorker } from "./core";

// /judge/worker.js로 내보낼 워커 코드입니다. 두 함수를 글자로 바꿔 "바로 실행하는 코드"로 이어 붙입니다.
export function judgeWorkerSource(): string {
  return `"use strict";\n(${installJudgeWorker.toString()})(self, (${createJudgeCore.toString()})());\n`;
}

// 워커 응답에만 붙이는 보안 헤더(CSP)입니다.
// 사용자 코드를 new Function으로 실행해야 해서 'unsafe-eval'을 허용하는 대신, 네트워크(connect-src)와 다른 스크립트 불러오기를 모두 막습니다.
// 워커는 원래 DOM·쿠키·localStorage에 닿지 못합니다.
export const judgeWorkerHeaders: Record<string, string> = {
  "Content-Type": "text/javascript; charset=utf-8",
  "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-eval'; connect-src 'none'",
  // nosniff는 브라우저가 내용을 보고 종류를 짐작하지 않게 합니다.
  "X-Content-Type-Options": "nosniff",
  // 내용이 빌드마다 같으므로 1시간 캐시합니다.
  "Cache-Control": "public, max-age=3600",
};
