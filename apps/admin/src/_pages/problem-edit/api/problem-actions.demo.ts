import type { ProblemFull } from "@unravel/domain";
import { invalidateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 problem-actions.ts(서버 액션) 대신 쓰인다.
export async function saveProblemAction(input: unknown): Promise<ActionResult<ProblemFull>> {
  const token = await sessionToken();
  const result = await runAction(() => api().adminSaveProblem(token, input));
  if (result.ok) invalidateDemo();
  return result;
}
