// 코딩 테스트를 만들고 상태(진행 중·마감)를 바꾸는 서버 액션입니다.
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 만들기 폼의 상태입니다.
export type CreateState = ActionResult<null> | null;

// 코딩 테스트를 만듭니다.
export async function createAssessmentAction(
  _prev: CreateState,
  form: FormData,
): Promise<CreateState> {
  const token = await sessionToken();
  const result = await runAction(() =>
    // 폼 값을 그대로 넘깁니다. 문자열 "60"을 숫자로 바꾸는 일과 범위 검사는 서비스의 zod 스키마가 합니다.
    api().createAssessment(token, {
      title: form.get("title"),
      description: form.get("description") ?? "",
      durationMinutes: form.get("durationMinutes"),
      // 체크박스처럼 같은 이름이 여러 개인 값은 getAll로 배열로 받습니다.
      problemSlugs: form.getAll("problemSlugs"),
    }),
  );
  if (!result.ok) return result;
  // 목록 화면의 캐시를 지웁니다.
  revalidatePath("/company");
  // 방금 만든 테스트의 화면으로 옮깁니다. ?created=1은 "만들었습니다" 안내를 띄우는 표시입니다.
  redirect(`/company/${result.data.id}?created=1`);
}

// 진행 중 ↔ 마감을 바꿉니다.
export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  // 상세와 목록 두 화면의 캐시를 지웁니다.
  revalidatePath(`/company/${id}`);
  revalidatePath("/company");
}
