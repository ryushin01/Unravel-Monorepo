"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

export type StartState = ActionResult<null> | null;

export async function startAttemptAction(_prev: StartState, form: FormData): Promise<StartState> {
  const token = await sessionToken();
  const code = String(form.get("code") ?? "");
  if (!token) redirect(`/login?next=${encodeURIComponent(`/tests?code=${code}`)}`);
  const result = await runAction(() => api().startAttempt(token, code));
  if (!result.ok) return result;
  redirect(`/tests/${result.data.id}`);
}

export async function finishAttemptAction(attemptId: string): Promise<ActionResult<null>> {
  const token = await sessionToken();
  const result = await runAction(async () => {
    await api().finishAttempt(token, attemptId);
    return null;
  });
  revalidatePath(`/tests/${attemptId}`);
  return result;
}
