// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 연결되는 파일입니다.
import { resetMemoryDb } from "@unravel/core";
import { navigateDemo } from "@/shared/api";
import { clearSession } from "@/shared/api/index.server";

// 이 브라우저의 데모 DB(IndexedDB)를 처음 상태로 되돌리고, 로그인도 풀고, 로그인 화면으로 옮깁니다.
export async function resetDemoAction(): Promise<void> {
  await resetMemoryDb();
  await clearSession();
  return navigateDemo("/login?reset=1");
}
