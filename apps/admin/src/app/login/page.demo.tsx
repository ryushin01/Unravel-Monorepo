// 정적 데모 빌드에서만 쓰이는 로그인 라우트입니다(next.config의 pageExtensions가 *.demo.tsx만 고릅니다).
import { LoginPage, loginMetadata } from "@/_pages/login";

export const metadata = loginMetadata;

// 정적 내보내기는 빌드할 때 주소의 ? 뒤 값을 알 수 없습니다. 그래서 빈 값을 넘기고, 안내(login-notice.demo.tsx)가 브라우저 주소창에서 직접 읽습니다.
export default function Page() {
  return <LoginPage searchParams={Promise.resolve({})} />;
}
