"use server";

import { isDemoMode, resetMemoryDb } from "@unravel/core";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { clearSession } from "@/shared/api/index.server";

/** 데모 데이터(메모리 PGlite)를 시드 상태로 되돌린다. 데모 모드에서만 동작한다. */
export async function resetDemoAction(): Promise<void> {
  if (!isDemoMode()) return;
  await resetMemoryDb();
  await clearSession();
  revalidatePath("/", "layout");
  redirect("/login?reset=1");
}
