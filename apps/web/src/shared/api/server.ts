// 서버 전용 파일입니다(서버 컴포넌트·서버 액션·라우트 핸들러). 클라이언트 컴포넌트에서 가져오면 안 됩니다.
// 하는 일은 세 가지입니다. ① 데이터 창구(api) 꺼내기 ② 로그인 쿠키 읽고 쓰기 ③ 요청 시점 표시.
// gatewayFromEnv는 환경 변수를 보고 NestJS API·PostgreSQL·메모리 DB 가운데 맞는 창구를 골라 줍니다.
import { gatewayFromEnv, TOKEN_MAX_AGE_SECONDS } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
// cookies는 요청에 실려 온 쿠키를 읽고 쓰는 Next.js 함수입니다.
import { cookies } from "next/headers";
// connection은 "여기부터는 실제 요청이 왔을 때만 실행하라"고 Next.js에 알리는 함수입니다.
import { connection } from "next/server";
// cache는 한 번의 요청 안에서 같은 함수를 여러 번 불러도 한 번만 실행되게 해 줍니다.
import { cache } from "react";

// 로그인 토큰을 담는 쿠키 이름입니다. 백오피스는 다른 이름을 써서 서로 섞이지 않습니다.
export const SESSION_COOKIE = "unravel_session";

// 데이터 창구를 꺼냅니다. 화면 코드는 DB인지 API인지 몰라도 api().getProblem(...)처럼만 부르면 됩니다.
export function api() {
  return gatewayFromEnv().gateway;
}

// API·DB에 닿지 않아 내장 시드로 답하는 중인지 알려 줍니다. 화면은 이 값으로 "오프라인 데이터" 안내를 띄웁니다.
export async function isDataFallback(): Promise<boolean> {
  // 빌드할 때 미리 계산하지 않고 요청이 왔을 때 확인하도록 합니다(연결 상태는 그때그때 다르므로).
  await connection();
  return gatewayFromEnv().isFallback();
}

// 요청 시점에만 읽어야 하는 데이터(제출 수처럼 바뀌는 값) 앞에 둡니다. 사전 렌더링에서 돌지 않게 합니다.
export async function requestScope(): Promise<void> {
  await connection();
}

// 로그인 쿠키에서 토큰을 읽습니다.
// connection()을 먼저 부르는 까닭: 토큰 검증은 지금 시각과 만료 시각을 견주는데, Next.js가 쿠키를 넣어 미리 그리는 단계(runtime prefetch)에서
// 시각을 읽으면 blocking-prerender-current-time 오류가 납니다. 요청 시점으로 미루면 그 오류가 없습니다.
export async function sessionToken(): Promise<string | null> {
  await connection();
  // ?.는 쿠키가 없으면 undefined가 되게 하고, ?? null은 그 undefined를 null로 바꿉니다.
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

// 지금 로그인한 사용자입니다. cache로 감싸서, 한 요청 안에서 머리말·본문이 각각 불러도 실제 조회는 한 번만 합니다.
export const getSession = cache(
  async (): Promise<SessionUser | null> => api().me(await sessionToken()),
);

// 로그인에 성공하면 토큰을 쿠키에 넣습니다.
export async function setSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    // httpOnly: 자바스크립트가 쿠키를 읽지 못하게 합니다. 악성 스크립트(XSS)가 토큰을 훔쳐 가는 것을 막습니다.
    httpOnly: true,
    // sameSite "lax": 다른 사이트에서 보낸 요청에는 쿠키를 싣지 않습니다(CSRF 방어). 링크를 눌러 들어오는 것은 허용합니다.
    sameSite: "lax",
    // secure: 운영에서는 HTTPS로만 쿠키를 보냅니다. 로컬 개발(http)에서는 꺼 둡니다.
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // 쿠키 수명을 토큰 수명(7일)과 같게 맞춥니다.
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
}

// 로그아웃하면 쿠키를 지웁니다.
export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

// 서버 액션의 결과 모양(ActionResult)과 오류를 문구로 바꾸는 함수(runAction)는 두 앱과 정적 데모가 같이 쓰도록 @unravel/core에 있습니다.
// 화면 코드가 전처럼 이 파일에서 가져올 수 있도록 다시 내보냅니다.
export { type ActionResult, runAction } from "@unravel/core";
