// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다.
import type { CaseResult, JudgeCases, Submission } from "@unravel/domain";
import { invalidateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 채점에 쓸 테스트를 브라우저 안의 서비스에서 받습니다.
export async function fetchCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}

// 채점 결과를 이 브라우저의 데모 DB에 기록합니다.
export async function submitAction(input: {
  problemSlug: string;
  code: string;
  results: CaseResult[];
  attemptId?: string;
}): Promise<ActionResult<Submission>> {
  const token = await sessionToken();
  const result = await runAction(() => api().createSubmission(token, input));
  // 기록이 늘었으니 화면이 다시 읽게 알립니다.
  if (result.ok) invalidateDemo();
  return result;
}
