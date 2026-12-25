// 정적 데모(브라우저 데모) 빌드에서 server.ts 대신 쓰이는 파일입니다(next.config의 turbopack.resolveExtensions가 .demo.ts를 먼저 고릅니다).
// 같은 서비스(@unravel/core)를 브라우저 안의 PGlite(IndexedDB)로 부르고, 로그인 토큰은 쿠키 대신 localStorage에 둡니다.
// 함수 이름과 모양을 server.ts와 똑같이 맞췄기 때문에, 화면 코드는 어느 쪽이 연결됐는지 몰라도 됩니다.
import { createLocalGateway, type Gateway, getDb } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";

// 이름은 server.ts와 같지만 여기서는 localStorage의 키로 씁니다.
export const SESSION_COOKIE = "unravel_session";

// 창구는 한 번만 만들어 다시 씁니다. 처음에는 비어 있습니다.
let gateway: Gateway | undefined;

export function api(): Gateway {
  // ??=는 "비어 있을 때만 넣기"입니다. 두 번째부터는 만들어 둔 것을 그대로 씁니다.
  gateway ??= createLocalGateway(async () => (await getDb()).db);
  return gateway;
}

// 정적 데모에서는 "이 브라우저의 데이터를 새 판에 맞추지 못해 처음 상태로 다시 만들었는지"입니다(client.demo.ts).
export async function isDataFallback(): Promise<boolean> {
  return (await getDb()).fallback;
}

// 서버의 요청 시점 표시(connection())에 해당합니다. 브라우저에서는 늘 "지금"이라 할 일이 없습니다.
export async function requestScope(): Promise<void> {}

// 로그인 토큰을 localStorage에서 읽습니다. 서버 함수와 모양을 맞추려고 async로 둡니다.
export async function sessionToken(): Promise<string | null> {
  return localStorage.getItem(SESSION_COOKIE);
}

// 토큰으로 사용자를 찾습니다. 토큰이 없거나 만료됐으면 null입니다.
export async function getSession(): Promise<SessionUser | null> {
  return api().me(await sessionToken());
}

// 로그인하면 토큰을 localStorage에 넣습니다.
export async function setSession(token: string) {
  localStorage.setItem(SESSION_COOKIE, token);
}

// 로그아웃하면 지웁니다.
export async function clearSession() {
  localStorage.removeItem(SESSION_COOKIE);
}

// 결과 모양과 오류 바꾸기는 server.ts와 같은 것을 씁니다.
export { type ActionResult, runAction } from "@unravel/core";
