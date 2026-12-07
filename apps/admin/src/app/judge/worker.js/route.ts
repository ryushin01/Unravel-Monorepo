// 주소 /judge/worker.js의 라우트 핸들러입니다. 제출 코드를 다시 채점하는 Web Worker의 스크립트를 내보냅니다.
import { judgeWorkerHeaders, judgeWorkerSource } from "@unravel/judge/worker-source";

// 워커 스크립트에는 따로 된 보안 헤더(CSP)를 붙여 네트워크를 막습니다. 실행되는 코드가 밖으로 요청을 보내지 못합니다.
export function GET() {
  return new Response(judgeWorkerSource(), { headers: judgeWorkerHeaders });
}
