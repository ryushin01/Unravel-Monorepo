// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다.
import { invalidateDemo, navigateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 만들기 폼의 상태입니다.
export type CreateState = ActionResult<null> | null;

// 코딩 테스트를 만듭니다. 이 브라우저의 데모 DB에 저장됩니다.
export async function createAssessmentAction(
  _prev: CreateState,
  form: FormData,
): Promise<CreateState> {
  const token = await sessionToken();
  const result = await runAction(() =>
    api().createAssessment(token, {
      title: form.get("title"),
      description: form.get("description") ?? "",
      durationMinutes: form.get("durationMinutes"),
      problemSlugs: form.getAll("problemSlugs"),
    }),
  );
  if (!result.ok) return result;
  // 방금 만든 테스트의 화면으로 옮깁니다.
  return navigateDemo(`/company/${result.data.id}?created=1`);
}

// 진행 중 ↔ 마감을 바꿉니다.
export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  // 데이터가 바뀌었다고 알려 화면이 다시 읽게 합니다.
  invalidateDemo();
}
