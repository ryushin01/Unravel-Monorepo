// 정적 데모 빌드에서 index.ts 대신 연결되는 공개 목록입니다(turbopack.resolveExtensions가 x.demo.ts를 먼저 고릅니다).
// 데모 화면을 여기서만 내보내는 이유: index.ts에 넣으면 서버 빌드의 브라우저 번들에 서버 전용 모듈이 끌려 들어갑니다.

export { ProblemEditDemoPage, ProblemNewDemoPage } from "./ui/problem-edit-demo-page";
export {
  ProblemEditPage,
  ProblemNewPage,
  problemEditMetadata,
  problemNewMetadata,
} from "./ui/problem-edit-page";
