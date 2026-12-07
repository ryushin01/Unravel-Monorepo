// 정적 데모 빌드(NEXT_PUBLIC_STATIC_DEMO=1, Cloudflare Pages)에서만 쓰이는 라우트 파일입니다. next.config의 pageExtensions가 *.demo.tsx만 고릅니다.
// 정적 내보내기는 주소마다 HTML을 미리 만들어야 하는데 id는 미리 알 수 없습니다. 그래서 자리표시 하나(`_`)만 만들고, _redirects가 모든 id를 이 파일로 보냅니다.
// 화면은 브라우저 주소창에서 실제 id를 읽습니다.
import { CompanyDetailDemoPage, companyDetailMetadata } from "@/_pages/company-detail/index.demo";
// metadata를 내보내면 Next.js가 <title> 같은 머리말 태그를 만듭니다.
export const metadata = companyDetailMetadata;

// 기본 내보내기는 서버 컴포넌트여야 합니다. 그래야 Next.js가 이 파일의 metadata와 generateStaticParams를 읽습니다.
export default function Page() {
  return <CompanyDetailDemoPage />;
}

// 빌드할 때 만들 주소 목록입니다. 자리표시 `_` 하나만 만듭니다.
export function generateStaticParams() {
  return [{ id: "_" }];
}
