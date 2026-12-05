import type { JudgeCases } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 regrade-actions.ts(서버 액션) 대신 쓰인다.
export async function reviewCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}
