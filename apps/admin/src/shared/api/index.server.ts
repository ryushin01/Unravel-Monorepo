// 서버 전용 창구의 공개 목록입니다. 쿠키·DB에 닿는 함수라서 클라이언트 컴포넌트에서는 가져오지 않습니다.
// 정적 데모 빌드에서는 "./server"가 server.demo.ts로 연결됩니다.
export {
  type ActionResult,
  api,
  clearSession,
  getSession,
  isDataFallback,
  requireAdmin,
  runAction,
  SESSION_COOKIE,
  sessionToken,
  setSession,
} from "./server";
