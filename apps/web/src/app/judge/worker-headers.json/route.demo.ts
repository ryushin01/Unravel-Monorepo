// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
// 정적 파일에는 응답 헤더를 붙일 수 없어, 채점 워커 헤더를 내보내 두면 scripts/pages-files.mjs가 _headers로 옮기고 이 파일은 지운다.
import { judgeWorkerHeaders } from "@unravel/judge/worker-source";

export const dynamic = "force-static";

export function GET() {
  return Response.json(judgeWorkerHeaders);
}
