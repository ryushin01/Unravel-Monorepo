// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다.
import { resetMemoryDb } from "@unravel/core";
import { navigateDemo } from "@/shared/api";
import { clearSession } from "@/shared/api/index.server";

// 이 브라우저의 데모 DB(IndexedDB)를 시드 상태로 되돌리고 첫 화면으로 갑니다.
export async function resetDemoAction(): Promise<void> {
  await resetMemoryDb();
  await clearSession();
  return navigateDemo("/?reset=1");
}
