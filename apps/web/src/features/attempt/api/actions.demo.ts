// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다. 같은 일을 브라우저 안에서 합니다.
// redirect 대신 navigateDemo(주소 옮기기), revalidatePath 대신 invalidateDemo(다시 읽으라는 신호)를 씁니다.
import { invalidateDemo, navigateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 폼의 상태입니다. actions.ts와 같은 모양입니다.
export type StartState = ActionResult<null> | null;

// 초대 코드로 응시를 시작합니다.
export async function startAttemptAction(_prev: StartState, form: FormData): Promise<StartState> {
  const token = await sessionToken();
  const code = String(form.get("code") ?? "");
  // 로그인하지 않았으면 로그인 화면으로 옮깁니다.
  if (!token) return navigateDemo(`/login?next=${encodeURIComponent(`/tests?code=${code}`)}`);
  const result = await runAction(() => api().startAttempt(token, code));
  if (!result.ok) return result;
  // 성공하면 응시 화면으로 옮깁니다.
  return navigateDemo(`/tests/${result.data.id}`);
}

// 응시를 마칩니다.
export async function finishAttemptAction(attemptId: string): Promise<ActionResult<null>> {
  const token = await sessionToken();
  const result = await runAction(async () => {
    await api().finishAttempt(token, attemptId);
    return null;
  });
  // 데이터가 바뀌었다고 알려 화면이 다시 읽게 합니다.
  invalidateDemo();
  return result;
}
