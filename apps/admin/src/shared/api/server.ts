import { gatewayFromEnv, TOKEN_MAX_AGE_SECONDS } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

// 서버 전용(서버 컴포넌트·서버 액션·라우트 핸들러). 클라이언트 컴포넌트에서 가져오지 않는다.

export const SESSION_COOKIE = "unravel_admin_session";

export function api() {
  return gatewayFromEnv().gateway;
}

/** API·DB에 닿지 않아 내장 시드로 답하는 중인지 */
export async function isDataFallback(): Promise<boolean> {
  await connection();
  return gatewayFromEnv().isFallback();
}

/**
 * 로그인 쿠키. connection()으로 요청 시점에만 읽게 해, 토큰 검증(시각 비교)이 쿠키를 넣은 사전 렌더링(runtime prefetch)에서
 * 돌지 않게 한다(Next.js의 blocking-prerender-current-time 오류 방지).
 */
export async function sessionToken(): Promise<string | null> {
  await connection();
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** 요청 하나 안에서는 한 번만 사용자를 읽는다. */
export const getSession = cache(
  async (): Promise<SessionUser | null> => api().me(await sessionToken()),
);

export async function setSession(token: string) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_MAX_AGE_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

// 서버 액션의 결과 모양과 오류 바꾸기는 두 앱과 정적 데모가 같이 쓰도록 @unravel/core에 있다.
export { type ActionResult, runAction } from "@unravel/core";

/** 운영자만 들어온다. 아니면 로그인 화면으로 보낸다. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  if (user?.role !== "admin") redirect("/login");
  return user;
}
