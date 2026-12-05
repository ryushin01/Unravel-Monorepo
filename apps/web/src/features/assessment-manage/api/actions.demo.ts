import { invalidateDemo, navigateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰인다.

export type CreateState = ActionResult<null> | null;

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
  return navigateDemo(`/company/${result.data.id}?created=1`);
}

export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  invalidateDemo();
}
