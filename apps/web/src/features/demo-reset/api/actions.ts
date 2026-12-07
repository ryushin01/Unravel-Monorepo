// 데모 데이터를 처음 상태로 되돌리는 서버 액션입니다.
"use server";

import { isDemoMode, resetMemoryDb } from "@unravel/core";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession } from "@/shared/api/index.server";

// 데모 데이터(메모리 PGlite)를 시드 상태로 되돌립니다.
export async function resetDemoAction(): Promise<void> {
  // 데모 모드가 아니면 아무것도 하지 않습니다. 운영 데이터를 지우는 일이 없게 하는 안전장치입니다.
  if (!isDemoMode()) return;
  await resetMemoryDb();
  // 데이터가 처음 상태가 되면 로그인한 사용자도 사라질 수 있으므로 로그아웃시킵니다.
  await clearSession();
  // 모든 화면의 캐시를 지웁니다("/"와 "layout"을 주면 그 아래 전부입니다).
  revalidatePath("/", "layout");
  // 첫 화면으로 옮깁니다.
  redirect("/?reset=1");
}
