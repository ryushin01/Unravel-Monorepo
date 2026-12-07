// 백오피스 로그인·로그아웃 서버 액션입니다("use server"라 이 파일의 함수는 서버에서만 실행됩니다).
"use server";

import { redirect } from "next/navigation";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";

// 로그인 폼의 상태입니다. 아직 제출하지 않았으면 null입니다.
export type LoginState = ActionResult<null> | null;

// 운영자가 아닌 계정으로 로그인했을 때의 문구입니다.
const NOT_ADMIN = "운영자 계정만 백오피스에 들어올 수 있습니다.";

// useActionState가 부르는 함수라 첫 인자로 이전 상태가, 둘째 인자로 폼 값(FormData)이 옵니다. 이전 상태는 쓰지 않아 이름 앞에 _를 붙였습니다.
export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  // 이메일과 비밀번호를 확인합니다. form.get의 값은 믿을 수 없는 입력이라 서비스가 zod로 검증합니다.
  const result = await runAction(() =>
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  // 실패하면 오류 문구와 칸별 오류를 그대로 폼에 돌려줍니다.
  if (!result.ok) return result;
  // 로그인은 됐지만 운영자가 아니면 쿠키를 심지 않고 거절합니다. 학습자·기업 계정은 백오피스에 들어올 수 없습니다.
  if (result.data.user.role !== "admin") return { ok: false, message: NOT_ADMIN, fieldErrors: {} };
  // 토큰을 쿠키에 저장합니다(httpOnly라 브라우저의 자바스크립트는 읽지 못합니다).
  await setSession(result.data.token);
  // redirect()는 오류를 던지는 방식으로 동작해 그 아래 코드는 실행되지 않습니다. 그래서 return이 없어도 됩니다.
  redirect("/");
}

// "운영자로 둘러보기" 버튼이 부릅니다. 데모 모드가 아니면 서비스가 거절합니다.
export async function demoLoginAction(): Promise<void> {
  const result = await runAction(() => api().demoLogin("admin"));
  // 실패하면 로그인 화면으로 돌아가 오류 문구를 보여 줍니다. 주소에 넣을 글자라 encodeURIComponent로 안전하게 바꿉니다.
  if (!result.ok) redirect(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  redirect("/");
}

// 로그아웃: 쿠키를 지우고 로그인 화면으로 보냅니다.
export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
