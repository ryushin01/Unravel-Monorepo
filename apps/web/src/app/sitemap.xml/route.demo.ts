// 정적 데모 빌드에서 /sitemap.xml을 만드는 라우트입니다.
// Turbopack이 sitemap.demo.ts 같은 이름을 특별한 파일로 알아보지 못해서, 같은 데이터를 Next.js의 변환 함수로 직접 XML로 바꿔 내보냅니다.
import { resolveSitemap } from "next/dist/build/webpack/loaders/metadata/resolve-route-data";
import { sitemap } from "@/_app/seo";

// 빌드할 때 한 번만 만들어 파일로 둡니다.
export const dynamic = "force-static";

// sitemap()이 만든 주소 목록을 XML 글자로 바꿔 응답합니다.
export async function GET() {
  return new Response(resolveSitemap(await sitemap()), {
    headers: { "Content-Type": "application/xml" },
  });
}
