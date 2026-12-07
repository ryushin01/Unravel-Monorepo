// 주소 /company/<id>의 라우트 파일입니다. 화면 코드는 _pages 층에 있고, 여기서는 다시 내보내기만 합니다(FSD 규칙).
// Next.js는 default를 화면으로, metadata를 <title> 등으로 씁니다.
export {
  CompanyDetailPage as default,
  companyDetailMetadata as metadata,
} from "@/_pages/company-detail";
