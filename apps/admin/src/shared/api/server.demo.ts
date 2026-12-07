import { createLocalGateway, type Gateway, getDb } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { redirect } from "next/navigation";

// 정적 데모(브라우저 데모) 빌드에서 server.ts 대신 쓰인다(next.config의 turbopack.resolveExtensions).
// 같은 서비스(@unravel/core)를 브라우저 안의 PGlite(IndexedDB)로 부르고, 로그인 토큰은 쿠키 대신 localStorage에 둔다.

export const SESSION_COOKIE = "unravel_admin_session";

let gateway: Gateway | undefined;

export function api(): Gateway {
  gateway ??= createLocalGateway(async () => (await getDb()).db);
  return gateway;
}

/** 정적 데모는 처음부터 브라우저 안의 시드 데이터라 대체 안내를 띄우지 않는다. */
export async function isDataFallback(): Promise<boolean> {
  return false;
}

/** 서버의 요청 시점 표시(connection()). 브라우저에서는 할 일이 없다. */
export async function requestScope(): Promise<void> {}

export async function sessionToken(): Promise<string | null> {
  return localStorage.getItem(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  return api().me(await sessionToken());
}

export async function setSession(token: string) {
  localStorage.setItem(SESSION_COOKIE, token);
}

export async function clearSession() {
  localStorage.removeItem(SESSION_COOKIE);
}

export { type ActionResult, runAction } from "@unravel/core";

/** 운영자만 들어온다. 아니면 로그인 화면으로 보낸다. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  if (user?.role !== "admin") redirect("/login");
  return user;
}
