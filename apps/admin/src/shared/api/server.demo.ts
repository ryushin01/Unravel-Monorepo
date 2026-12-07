// 정적 데모(브라우저 데모) 빌드에서 server.ts 대신 연결되는 파일입니다(next.config의 turbopack.resolveExtensions).
// 같은 서비스(@unravel/core)를 브라우저 안의 PGlite(IndexedDB)로 부르고, 로그인 토큰은 쿠키 대신 localStorage에 둡니다.
import { createLocalGateway, type Gateway, getDb } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { redirect } from "next/navigation";

// 토큰을 저장하는 이름입니다. 유저 웹과 다른 이름을 써서 두 앱의 로그인이 섞이지 않습니다.
export const SESSION_COOKIE = "unravel_admin_session";

// 게이트웨이(서비스로 가는 창구)는 한 번만 만들어 다시 씁니다.
let gateway: Gateway | undefined;

export function api(): Gateway {
  // ??= 는 "비어 있을 때만 넣기"입니다. 처음 부를 때만 만들고 그 뒤로는 같은 것을 돌려줍니다.
  gateway ??= createLocalGateway(async () => (await getDb()).db);
  return gateway;
}

// 정적 데모는 처음부터 브라우저 안의 시드 데이터라 "오프라인 데이터" 안내를 띄우지 않습니다.
export async function isDataFallback(): Promise<boolean> {
  return false;
}

// 서버에서는 "요청 시점에 실행"을 표시하는 함수입니다. 브라우저에서는 할 일이 없어 비워 둡니다(모양만 맞춥니다).
export async function requestScope(): Promise<void> {}

// 서버 쪽과 같은 모양(async)으로 맞춰 둡니다. 부르는 쪽 코드를 바꾸지 않기 위해서입니다.
export async function sessionToken(): Promise<string | null> {
  return localStorage.getItem(SESSION_COOKIE);
}

// 토큰으로 지금 사용자를 알아냅니다. 토큰이 없거나 틀리면 null입니다.
export async function getSession(): Promise<SessionUser | null> {
  return api().me(await sessionToken());
}

export async function setSession(token: string) {
  localStorage.setItem(SESSION_COOKIE, token);
}

export async function clearSession() {
  localStorage.removeItem(SESSION_COOKIE);
}

// 서버 액션의 결과 모양과 오류 바꾸기는 @unravel/core의 것을 그대로 다시 내보냅니다.
export { type ActionResult, runAction } from "@unravel/core";

// 운영자만 들어옵니다. 아니면 로그인 화면으로 보냅니다.
export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSession();
  // redirect()는 오류를 던지는 방식이라, 이 줄을 지나면 user는 운영자라고 TypeScript도 알게 됩니다.
  if (user?.role !== "admin") redirect("/login");
  return user;
}
