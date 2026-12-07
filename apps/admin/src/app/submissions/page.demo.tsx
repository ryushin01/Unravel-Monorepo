// 정적 데모 빌드에서만 쓰이는 제출 기록 라우트입니다.
import { SubmissionsDemoPage, submissionsMetadata } from "@/_pages/submissions/index.demo";

export const metadata = submissionsMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata를 읽습니다.
export default function Page() {
  return <SubmissionsDemoPage />;
}
