"use server";

import type { Role } from "@unravel/domain";
import { redirect } from "next/navigation";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";

export type LoginState = ActionResult<null> | null;

const homeOf: Record<Role, string> = {
  learner: "/problems",
  company: "/company",
  admin: "/problems",
};

/** 돌아갈 주소는 이 사이트 안의 경로만 허용한다(열린 리디렉트 방지). */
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
  redirect(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

export async function demoLoginAction(form: FormData): Promise<void> {
  const role = form.get("role");
  const result = await runAction(() => api().demoLogin(role));
  if (!result.ok) redirect(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  redirect(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
