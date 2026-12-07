// 서버 전용 창구입니다(서버 컴포넌트·서버 액션·라우트 핸들러). 클라이언트 컴포넌트에서 가져오지 않습니다.
// 화면은 DB나 API를 직접 부르지 않고 언제나 이 파일의 api()를 거칩니다.
import { gatewayFromEnv, TOKEN_MAX_AGE_SECONDS } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

// 로그인 쿠키의 이름입니다. 유저 웹과 다른 이름이라 두 앱의 로그인이 섞이지 않습니다.
export const SESSION_COOKIE = "unravel_admin_session";

// 게이트웨이를 돌려줍니다. 환경 변수에 따라 NestJS API, PostgreSQL, 메모리 PGlite 가운데 하나로 이어집니다.
export function api() {
  return gatewayFromEnv().gateway;
}

// API·DB에 닿지 못해 내장 시드 데이터로 답하는 중인지 알려 줍니다.
export async function isDataFallback(): Promise<boolean> {
  // connection()은 "이 아래는 요청이 왔을 때 실행하라"는 표시입니다. 빌드할 때 미리 실행되지 않습니다.
  await connection();
  return gatewayFromEnv().isFallback();
}

// 로그인 쿠키에서 토큰을 읽습니다.
export async function sessionToken(): Promise<string | null> {
  // 요청 시점에만 읽게 합니다. 토큰 검증은 지금 시각과 견주는 일이라, 미리 만들어 두는 단계에서 돌면 Next.js가 오류(blocking-prerender-current-time)를 냅니다.
  await connection();
  // 쿠키가 없으면 null을 돌려줍니다(?. 와 ?? 로 없는 경우를 한 줄에 처리).
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

// React의 cache()로 감싸면 요청 하나 안에서는 여러 번 불러도 한 번만 실행됩니다. 머리말과 본문이 함께 불러도 DB는 한 번만 읽습니다.
export const getSession = cache(
  async (): Promise<SessionUser | null> => api().me(await sessionToken()),
);

// 로그인에 성공하면 토큰을 쿠키에 넣습니다.
export async function setSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    // httpOnly: 브라우저의 자바스크립트가 읽지 못합니다(XSS로 토큰이 새는 것을 막습니다).
    httpOnly: true,
    // sameSite "lax": 다른 사이트에서 보낸 폼 요청에는 쿠키가 실리지 않습니다(CSRF를 줄입니다).
    sameSite: "lax",
    // secure: 운영에서는 HTTPS에서만 쿠키를 보냅니다.
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // 토큰의 유효 기간과 같은 기간만 쿠키를 둡니다.
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
}

// 로그아웃하면 쿠키를 지웁니다.
export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

// 서버 액션의 결과 모양(ActionResult)과 오류 바꾸기(runAction)는 두 앱과 정적 데모가 같이 쓰도록 @unravel/core에 있습니다.
export { type ActionResult, runAction } from "@unravel/core";

// 운영자만 들어옵니다. 아니면 로그인 화면으로 보냅니다. 화면마다 맨 처음에 부릅니다.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  // redirect()는 오류를 던지는 방식이라, 이 줄을 지나면 user는 운영자라고 TypeScript도 알게 됩니다.
  if (user?.role !== "admin") redirect("/login");
  return user;
}
