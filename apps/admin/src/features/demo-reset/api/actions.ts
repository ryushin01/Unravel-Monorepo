// 데모 데이터를 처음 상태로 되돌리는 서버 액션입니다.
"use server";

import { isDemoMode, resetMemoryDb } from "@unravel/core";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession } from "@/shared/api/index.server";

// 데모 데이터(메모리 PGlite)를 시드 상태로 되돌립니다.
export async function resetDemoAction(): Promise<void> {
  // 데모 모드가 아니면 아무 일도 하지 않습니다. 실수로 운영 데이터가 지워지지 않게 하는 안전장치입니다.
  if (!isDemoMode()) return;
  await resetMemoryDb();
  // 계정도 처음 상태로 돌아가므로 로그인을 풉니다.
  await clearSession();
  // 레이아웃부터 모든 화면의 캐시를 지웁니다("layout"은 그 아래 화면 전부를 뜻합니다).
  revalidatePath("/", "layout");
  // ?reset=1을 붙여 로그인 화면에서 "되돌렸습니다" 안내를 보여 주게 합니다.
  redirect("/login?reset=1");
}
