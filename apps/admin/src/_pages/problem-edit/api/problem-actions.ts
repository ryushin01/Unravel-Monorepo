// 문제를 저장하는 서버 액션입니다("use server"라 서버에서만 실행됩니다).
"use server";

import type { ProblemFull } from "@unravel/domain";
import { revalidatePath } from "next/cache";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 새 문제 만들기와 고치기를 함께 맡습니다. 입력 검증과 운영자 권한 확인은 서비스(@unravel/core)가 합니다.
export async function saveProblemAction(input: unknown): Promise<ActionResult<ProblemFull>> {
  const token = await sessionToken();
  // runAction은 오류를 { ok: false, message, fieldErrors } 모양으로 바꿔 줍니다.
  const result = await runAction(() => api().adminSaveProblem(token, input));
  // 저장에 성공하면 목록과 이 문제의 편집 화면 캐시를 지워, 다음에 열 때 새 내용이 보이게 합니다.
  if (result.ok) {
    revalidatePath("/problems");
    revalidatePath(`/problems/${result.data.id}`);
  }
  return result;
}
