// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
export { feedGET as GET } from "@/_app/seo";

export const dynamic = "force-static";
