// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
import { LoginPage, loginMetadata } from "@/_pages/login";

export const metadata = loginMetadata;

// 정적 내보내기는 searchParams를 읽을 수 없다. 데모 안내(login-notice.demo.tsx)는 주소창의 검색어를 브라우저에서 읽는다.
export default function Page() {
  return <LoginPage searchParams={Promise.resolve({})} />;
}
