// 주소 /judge/worker.js의 라우트 핸들러입니다. 사용자 코드를 실행하는 Web Worker의 스크립트를 내보냅니다.
import { judgeWorkerHeaders, judgeWorkerSource } from "@unravel/judge/worker-source";

// 워커 스크립트에는 따로 된 보안 헤더(CSP)를 붙입니다. 네트워크를 막아 사용자 코드가 밖으로 요청을 보내지 못하게 합니다.
export function GET() {
  return new Response(judgeWorkerSource(), { headers: judgeWorkerHeaders });
}
