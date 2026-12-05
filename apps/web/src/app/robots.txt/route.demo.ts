// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
// Turbopack이 sitemap.demo.ts 같은 메타데이터 파일 이름을 알아보지 못해, 서버 빌드와 같은 데이터를 Next.js의 변환 함수로 직접 내보낸다.
import { resolveRobots } from "next/dist/build/webpack/loaders/metadata/resolve-route-data";
import { robots } from "@/_app/seo";

export const dynamic = "force-static";

export function GET() {
  return new Response(resolveRobots(robots()), { headers: { "Content-Type": "text/plain" } });
}
