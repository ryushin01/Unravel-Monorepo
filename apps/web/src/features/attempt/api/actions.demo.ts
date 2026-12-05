import { invalidateDemo, navigateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰인다.

export type StartState = ActionResult<null> | null;

export async function startAttemptAction(_prev: StartState, form: FormData): Promise<StartState> {
  const token = await sessionToken();
  const code = String(form.get("code") ?? "");
  if (!token) return navigateDemo(`/login?next=${encodeURIComponent(`/tests?code=${code}`)}`);
  const result = await runAction(() => api().startAttempt(token, code));
  if (!result.ok) return result;
  return navigateDemo(`/tests/${result.data.id}`);
}

export async function finishAttemptAction(attemptId: string): Promise<ActionResult<null>> {
  const token = await sessionToken();
  const result = await runAction(async () => {
    await api().finishAttempt(token, attemptId);
    return null;
  });
  invalidateDemo();
  return result;
}
