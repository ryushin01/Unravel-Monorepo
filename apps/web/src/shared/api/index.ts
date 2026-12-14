// 브라우저에서도 가져올 수 있는 공개 목록입니다. 쿠키·DB처럼 서버에서만 되는 것은 index.server.ts에 따로 둡니다.

// 정적 데모의 데이터 판 번호·주소 옮기기는 두 앱이 함께 쓰는 @unravel/app에 있습니다.
export { demoVersion, invalidateDemo, navigateDemo, subscribeDemo } from "@unravel/app/demo";
export { apiClient, type WebApiPaths } from "./client";
