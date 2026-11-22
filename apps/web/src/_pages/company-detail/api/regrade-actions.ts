"use server";

import type { TestCase } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

export async function reviewCasesAction(slug: string): Promise<ActionResult<TestCase[]>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}
