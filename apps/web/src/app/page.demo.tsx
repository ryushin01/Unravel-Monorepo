// 정적 데모 빌드에서만 쓰이는 첫 화면 라우트입니다(next.config의 pageExtensions가 *.demo.tsx만 고릅니다).
import { LandingDemoPage, landingMetadata } from "@/_pages/landing/index.demo";
export const metadata = landingMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata를 읽습니다.
export default function Page() {
  return <LandingDemoPage />;
}
