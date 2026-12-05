// 정적 데모(NEXT_PUBLIC_STATIC_DEMO=1) 빌드에서 index.ts 대신 쓰는 공개 API(turbopack.resolveExtensions).
// 데모 화면은 서버 빌드의 클라이언트 번들에 서버 모듈이 끌려 들어가지 않도록 여기서만 내보낸다.

export { CompanyDetailDemoPage } from "./ui/company-detail-demo-page";
export { CompanyDetailPage, companyDetailMetadata } from "./ui/company-detail-page";
