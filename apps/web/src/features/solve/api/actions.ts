"use server";

import type { CaseResult, JudgeCases, Submission } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

/** 제출할 때만 숨은 테스트까지 받는다. 채점은 브라우저 워커에서 한다. */
export async function fetchCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}

export async function submitAction(input: {
  problemSlug: string;
  code: string;
  results: CaseResult[];
  attemptId?: string;
}): Promise<ActionResult<Submission>> {
  const token = await sessionToken();
  return runAction(() => api().createSubmission(token, input));
}
