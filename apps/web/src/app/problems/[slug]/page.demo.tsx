// 정적 데모 빌드에서만 쓰이는 문제 상세 라우트입니다.
// 문제 주소 이름(slug)마다 HTML을 미리 만들 수 없어 자리표시 하나(`_`)만 만들고, _redirects가 모든 문제 주소를 이 파일로 보냅니다.
// 화면은 브라우저 주소창에서 실제 slug를 읽습니다.
import { ProblemDemoPage } from "@/_pages/problem/index.demo";
// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata와 generateStaticParams를 읽습니다.
export default function Page() {
  return <ProblemDemoPage />;
}

// 빌드할 때는 어떤 문제인지 모르므로 제목을 "문제"로 두고, 화면이 뜬 뒤 브라우저에서 문제 제목으로 바꿉니다(DemoTitle).
export const metadata = { title: "문제" };
// 빌드할 때 만들 주소 목록입니다. 자리표시 `_` 하나만 만듭니다.
export function generateStaticParams() {
  return [{ slug: "_" }];
}
