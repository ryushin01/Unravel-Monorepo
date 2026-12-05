// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
import { judgeWorkerHeaders, judgeWorkerSource } from "@unravel/judge/worker-source";

// 채점 워커 스크립트. 따로 된 CSP(네트워크 차단)를 붙여 내보낸다. 내용이 빌드마다 같으므로 정적으로 만든다.
export function GET() {
  return new Response(judgeWorkerSource(), { headers: judgeWorkerHeaders });
}

export const dynamic = "force-static";
