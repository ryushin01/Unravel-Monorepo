// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
import { SubmissionsDemoPage, submissionsMetadata } from "@/_pages/submissions/index.demo";

export const metadata = submissionsMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata·generateStaticParams를 읽는다.
export default function Page() {
  return <SubmissionsDemoPage />;
}
