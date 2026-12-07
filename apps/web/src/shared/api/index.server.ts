// 서버 전용 공개 목록입니다. 파일 이름의 .server가 "서버에서만 가져오세요"라는 표시입니다.
// 다른 폴더에서는 "@/shared/api/index.server"로만 가져옵니다(FSD의 공개 API 규칙). 정적 데모 빌드에서는 server.demo.ts가 대신 연결됩니다.
export {
  type ActionResult,
  api,
  clearSession,
  getSession,
  isDataFallback,
  requestScope,
  runAction,
  SESSION_COOKIE,
  sessionToken,
  setSession,
} from "./server";
