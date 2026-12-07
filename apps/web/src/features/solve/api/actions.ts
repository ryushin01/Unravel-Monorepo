// 채점에 쓸 테스트를 받고 채점 결과를 기록하는 서버 액션입니다. 코드 실행은 여기서 하지 않습니다(브라우저 워커가 합니다).
"use server";

import type { CaseResult, JudgeCases, Submission } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 제출할 때만 숨은 테스트까지 받습니다. 로그인한 사용자에게만 내려 줍니다.
export async function fetchCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}

// 브라우저가 채점한 사례별 결과를 서버에 기록합니다. 판정(정답·오답)은 서버가 결과에서 다시 계산합니다.
export async function submitAction(input: {
  problemSlug: string;
  code: string;
  results: CaseResult[];
  attemptId?: string;
}): Promise<ActionResult<Submission>> {
  const token = await sessionToken();
  return runAction(() => api().createSubmission(token, input));
}
