// 정적 데모 빌드에서만 쓰이는 새 문제 라우트입니다.
import { ProblemNewDemoPage, problemNewMetadata } from "@/_pages/problem-edit/index.demo";

export const metadata = problemNewMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata를 읽습니다.
export default function Page() {
  return <ProblemNewDemoPage />;
}
