// 정적 데모 빌드에서 쓰이는 채점 워커 스크립트 라우트입니다. 백오피스도 "다시 채점"에서 워커를 씁니다.
import { judgeWorkerHeaders, judgeWorkerSource } from "@unravel/judge/worker-source";

// 채점 워커의 자바스크립트를 응답으로 내보냅니다. 내용이 빌드마다 같으므로 파일로 만들어 둡니다.
export function GET() {
  return new Response(judgeWorkerSource(), { headers: judgeWorkerHeaders });
}

// 빌드할 때 한 번만 만들어 파일로 둡니다.
export const dynamic = "force-static";
