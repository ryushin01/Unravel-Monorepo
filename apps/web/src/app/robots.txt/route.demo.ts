// 정적 데모 빌드에서 /robots.txt를 만드는 라우트입니다.
// Turbopack이 robots.demo.ts 같은 이름을 특별한 파일로 알아보지 못해서, 같은 데이터를 Next.js의 변환 함수로 직접 글자로 바꿔 내보냅니다.
import { resolveRobots } from "next/dist/build/webpack/loaders/metadata/resolve-route-data";
import { robots } from "@/_app/seo";

// 빌드할 때 한 번만 만들어 파일로 둡니다.
export const dynamic = "force-static";

// robots()가 만든 객체를 robots.txt 글자 형식으로 바꿔 응답합니다.
export function GET() {
  return new Response(resolveRobots(robots()), { headers: { "Content-Type": "text/plain" } });
}
