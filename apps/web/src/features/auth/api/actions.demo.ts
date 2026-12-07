// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다. 같은 서비스를 브라우저 안에서 부릅니다.
import { navigateDemo } from "@/shared/api";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";
import { homeOf, safeNext } from "../lib/redirect";

// 로그인 폼의 상태입니다.
export type LoginState = ActionResult<null> | null;

// 로그인합니다. 토큰은 쿠키 대신 localStorage에 들어갑니다(setSession의 데모 구현).
export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const result = await runAction(() =>
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  if (!result.ok) return result;
  await setSession(result.data.token);
  // redirect 대신 navigateDemo로 주소를 옮깁니다.
  return navigateDemo(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

// 둘러보기로 들어갑니다.
export async function demoLoginAction(form: FormData): Promise<void> {
  const result = await runAction(() => api().demoLogin(form.get("role")));
  if (!result.ok) return navigateDemo(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  return navigateDemo(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

// 로그아웃하고 첫 화면으로 갑니다.
export async function logoutAction(): Promise<void> {
  await clearSession();
  return navigateDemo("/");
}
