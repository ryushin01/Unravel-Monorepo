// 다시 채점할 때 쓸 테스트 사례(숨은 테스트 포함)를 가져오는 서버 액션입니다.
"use server";

import type { JudgeCases } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 숨은 테스트는 아무에게나 주면 안 되므로, 서비스가 토큰으로 권한을 확인합니다.
export async function reviewCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  // 오류는 { ok: false, message } 모양으로 바꿔 돌려줍니다.
  return runAction(() => api().getJudgeCases(token, slug));
}
