"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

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
  revalidatePath("/company");
  redirect(`/company/${result.data.id}?created=1`);
}

export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  revalidatePath(`/company/${id}`);
  revalidatePath("/company");
}
