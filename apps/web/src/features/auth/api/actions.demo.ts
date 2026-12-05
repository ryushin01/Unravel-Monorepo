import type { Role } from "@unravel/domain";
import { navigateDemo } from "@/shared/api";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";

// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰인다. 같은 서비스를 브라우저 안에서 부른다.

export type LoginState = ActionResult<null> | null;

const homeOf: Record<Role, string> = {
  learner: "/problems",
  company: "/company",
  admin: "/problems",
};

function safeNext(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : null;
}

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const result = await runAction(() =>
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  if (!result.ok) return result;
  await setSession(result.data.token);
  return navigateDemo(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

export async function demoLoginAction(form: FormData): Promise<void> {
  const result = await runAction(() => api().demoLogin(form.get("role")));
  if (!result.ok) return navigateDemo(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  return navigateDemo(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  return navigateDemo("/");
}
