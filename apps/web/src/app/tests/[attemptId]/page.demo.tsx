// 정적 데모 빌드에서만 쓰이는 응시 화면 라우트입니다.
// 응시 id마다 HTML을 미리 만들 수 없어 자리표시 하나(`_`)만 만들고, _redirects가 모든 id를 이 파일로 보냅니다.
// 화면은 브라우저 주소창에서 실제 id를 읽습니다.
import { AttemptDemoPage, attemptMetadata } from "@/_pages/attempt/index.demo";
export const metadata = attemptMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata와 generateStaticParams를 읽습니다.
export default function Page() {
  return <AttemptDemoPage />;
}

// 빌드할 때 만들 주소 목록입니다. 자리표시 `_` 하나만 만듭니다.
export function generateStaticParams() {
  return [{ attemptId: "_" }];
}
