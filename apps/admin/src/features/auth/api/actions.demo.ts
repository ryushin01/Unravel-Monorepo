// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 연결되는 파일입니다. 같은 서비스를 브라우저 안에서 부릅니다.
// 서버의 쿠키 대신 localStorage에 토큰을 두고, redirect() 대신 navigateDemo()로 주소를 옮깁니다.
import { navigateDemo } from "@/shared/api";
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

// useActionState가 부르는 함수라 첫 인자로 이전 상태가 옵니다. 쓰지 않으므로 이름 앞에 _를 붙였습니다.
export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  // 이메일과 비밀번호를 확인합니다. 값 검증은 서비스(zod)가 합니다.
  const result = await runAction(() =>
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  // 실패하면 오류 문구와 칸별 오류를 그대로 폼에 돌려줍니다.
  if (!result.ok) return result;
  // 로그인은 됐지만 운영자가 아니면 토큰을 저장하지 않고 거절합니다.
  if (result.data.user.role !== "admin") return { ok: false, message: NOT_ADMIN, fieldErrors: {} };
  // 토큰을 저장하고 대시보드로 옮깁니다.
  await setSession(result.data.token);
  return navigateDemo("/");
}

// "운영자로 둘러보기" 버튼이 부릅니다.
export async function demoLoginAction(): Promise<void> {
  const result = await runAction(() => api().demoLogin("admin"));
  // 실패하면 로그인 화면으로 돌아가 주소에 실은 오류 문구를 보여 줍니다.
  if (!result.ok) return navigateDemo(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  return navigateDemo("/");
}

// 로그아웃: 토큰을 지우고 로그인 화면으로 옮깁니다.
export async function logoutAction(): Promise<void> {
  await clearSession();
  return navigateDemo("/login");
}
