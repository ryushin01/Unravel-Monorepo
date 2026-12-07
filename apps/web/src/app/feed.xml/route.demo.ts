// 정적 데모 빌드에서 쓰이는 RSS 피드 라우트입니다.
export { feedGET as GET } from "@/_app/seo";

// force-static은 "요청마다 만들지 말고 빌드할 때 파일로 만들어 두라"는 뜻입니다. 정적 내보내기에서는 꼭 필요합니다.
export const dynamic = "force-static";
