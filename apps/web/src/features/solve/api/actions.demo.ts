import type { CaseResult, JudgeCases, Submission } from "@unravel/domain";
import { invalidateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰인다.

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
  const result = await runAction(() => api().createSubmission(token, input));
  if (result.ok) invalidateDemo();
  return result;
}
