// 코딩 테스트의 상태(진행 중·마감)를 바꾸는 서버 액션입니다.
"use server";

import { revalidatePath } from "next/cache";
import { api, runAction, sessionToken } from "@/shared/api/index.server";

// 진행 중 ↔ 마감을 바꿉니다.
export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  // 상세와 목록 두 화면의 캐시를 지웁니다.
  revalidatePath(`/company/${id}`);
  revalidatePath("/company");
}
