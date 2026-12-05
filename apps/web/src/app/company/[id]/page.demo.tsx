// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages) 빌드의 라우트. next.config의 pageExtensions가 이 파일만 고른다.
// 정적 내보내기라 주소마다 HTML을 미리 만들 수 없어 자리표시 하나(`_`)만 만들고, public/_redirects가 모든 id를 이 쪽으로 보낸다.
// 화면은 브라우저 주소창에서 id를 읽는다.
import { CompanyDetailDemoPage, companyDetailMetadata } from "@/_pages/company-detail/index.demo";
export const metadata = companyDetailMetadata;

// 기본 내보내기를 서버 컴포넌트로 두어야 Next.js가 이 파일의 metadata·generateStaticParams를 읽는다.
export default function Page() {
  return <CompanyDetailDemoPage />;
}

export function generateStaticParams() {
  return [{ id: "_" }];
}
