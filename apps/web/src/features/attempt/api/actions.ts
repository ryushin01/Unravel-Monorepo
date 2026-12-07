// 응시를 시작하고 마치는 서버 액션입니다. "use server"가 붙은 파일의 함수는 브라우저에서 부르면 서버에서 실행됩니다.
"use server";

// revalidatePath는 그 주소의 캐시를 지워 다음에 새 데이터로 그리게 합니다.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 폼의 상태입니다. 처음에는 null, 실패하면 오류 문구가 담깁니다.
export type StartState = ActionResult<null> | null;

// 초대 코드로 응시를 시작합니다. useActionState가 부르므로 첫 인자는 이전 상태, 둘째 인자는 폼 값입니다.
export async function startAttemptAction(_prev: StartState, form: FormData): Promise<StartState> {
  const token = await sessionToken();
  // 폼 값은 문자열이 아닐 수도 있어(없으면 null) String으로 감싸고 빈 문자열을 기본값으로 둡니다.
  const code = String(form.get("code") ?? "");
  // 로그인하지 않았으면 로그인 화면으로 보냅니다. 로그인 뒤 초대 코드가 채워진 채 돌아오도록 주소를 함께 넘깁니다.
  if (!token) redirect(`/login?next=${encodeURIComponent(`/tests?code=${code}`)}`);
  // 서비스를 부르고, 오류는 화면에 보일 문구로 바꿉니다.
  const result = await runAction(() => api().startAttempt(token, code));
  // 실패하면 그 결과를 폼에 돌려줍니다.
  if (!result.ok) return result;
  // 성공하면 응시 화면으로 옮깁니다. redirect는 예외를 던져 흐름을 끊으므로 그 뒤 코드는 실행되지 않습니다.
  redirect(`/tests/${result.data.id}`);
}

// 응시를 마칩니다. 마치면 더 제출할 수 없습니다.
export async function finishAttemptAction(attemptId: string): Promise<ActionResult<null>> {
  const token = await sessionToken();
  const result = await runAction(async () => {
    await api().finishAttempt(token, attemptId);
    // 돌려줄 값이 없으므로 null을 돌려 ActionResult<null> 모양에 맞춥니다.
    return null;
  });
  // 응시 화면의 캐시를 지워 "마침" 상태로 다시 그리게 합니다.
  revalidatePath(`/tests/${attemptId}`);
  return result;
}
