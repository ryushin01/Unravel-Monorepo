"use server";

import { redirect } from "next/navigation";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";
import { homeOf, safeNext } from "../lib/redirect";

export type LoginState = ActionResult<null> | null;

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
