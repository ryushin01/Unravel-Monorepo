"use server";

import type { ProblemFull } from "@unravel/domain";
import { revalidatePath } from "next/cache";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

export async function saveProblemAction(input: unknown): Promise<ActionResult<ProblemFull>> {
  const token = await sessionToken();
  const result = await runAction(() => api().adminSaveProblem(token, input));
  if (result.ok) {
    revalidatePath("/problems");
    revalidatePath(`/problems/${result.data.id}`);
  }
  return result;
}
