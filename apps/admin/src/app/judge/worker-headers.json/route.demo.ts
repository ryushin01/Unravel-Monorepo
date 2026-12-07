// 정적 데모 빌드에서만 쓰이는 파일입니다. 정적 파일에는 응답 헤더를 붙일 수 없어서, 채점 워커에 붙일 헤더를 JSON으로 내보내 둡니다.
// 빌드 뒤 scripts/pages-files.mjs가 이 JSON을 Cloudflare Pages의 _headers 파일로 옮기고, 이 JSON 파일은 지웁니다.
import { judgeWorkerHeaders } from "@unravel/judge/worker-source";

// force-static은 "요청마다 만들지 말고 빌드할 때 파일로 만들어 두라"는 뜻입니다.
export const dynamic = "force-static";

export function GET() {
  return Response.json(judgeWorkerHeaders);
}
