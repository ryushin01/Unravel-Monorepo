// 정적 데모 빌드에서만 쓰이는 문제 편집 라우트입니다.
import { ProblemEditDemoPage, problemEditMetadata } from "@/_pages/problem-edit/index.demo";

export const metadata = problemEditMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata와 generateStaticParams를 읽습니다.
export default function Page() {
  return <ProblemEditDemoPage />;
}

// 정적 내보내기는 id마다 HTML을 미리 만들 수 없습니다. 자리표시 하나(`_`)만 만들고, _redirects가 모든 id를 이 파일로 보냅니다.
// 화면은 브라우저 주소창에서 실제 id를 읽습니다.
export function generateStaticParams() {
  return [{ id: "_" }];
}
