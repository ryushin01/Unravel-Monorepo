// 정적 데모 빌드에서 problem-actions.ts(서버 액션) 대신 연결되는 파일입니다. 브라우저 안의 서비스(PGlite)를 바로 부릅니다.
import type { ProblemFull } from "@unravel/domain";
import { invalidateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 문제를 저장합니다. 함수 이름과 모양은 서버 액션과 같습니다.
export async function saveProblemAction(input: unknown): Promise<ActionResult<ProblemFull>> {
  const token = await sessionToken();
  const result = await runAction(() => api().adminSaveProblem(token, input));
  // 서버의 revalidatePath 대신 "데이터가 바뀌었다"고 알려, 화면(DemoAsync)이 다시 읽게 합니다.
  if (result.ok) invalidateDemo();
  return result;
}
