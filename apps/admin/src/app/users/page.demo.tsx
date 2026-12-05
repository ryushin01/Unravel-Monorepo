// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
import { UsersDemoPage, usersMetadata } from "@/_pages/users/index.demo";

export const metadata = usersMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata·generateStaticParams를 읽는다.
export default function Page() {
  return <UsersDemoPage />;
}
