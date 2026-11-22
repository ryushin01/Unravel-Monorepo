import { judgeWorkerHeaders, judgeWorkerSource } from "@unravel/judge/worker-source";

// 채점 워커 스크립트. 따로 된 CSP(네트워크 차단)를 붙여 내보낸다. 내용이 빌드마다 같으므로 정적으로 만든다.
export function GET() {
  return new Response(judgeWorkerSource(), { headers: judgeWorkerHeaders });
}
