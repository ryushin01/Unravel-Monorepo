// 정적 데모 빌드에서 regrade-actions.ts(서버 액션) 대신 연결되는 파일입니다. 브라우저 안의 서비스를 바로 부릅니다.
import type { JudgeCases } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 함수 이름과 모양은 서버 액션과 같아서, 부르는 쪽 코드는 그대로입니다.
export async function reviewCasesAction(slug: string): Promise<ActionResult<JudgeCases>> {
  const token = await sessionToken();
  return runAction(() => api().getJudgeCases(token, slug));
}
