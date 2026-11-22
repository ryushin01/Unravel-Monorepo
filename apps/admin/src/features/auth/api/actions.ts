"use server";

import { redirect } from "next/navigation";
import {
  type ActionResult,
  api,
  clearSession,
  runAction,
  setSession,
} from "@/shared/api/index.server";

export type LoginState = ActionResult<null> | null;

const NOT_ADMIN = "운영자 계정만 백오피스에 들어올 수 있습니다.";

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const result = await runAction(() =>
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  if (!result.ok) return result;
  if (result.data.user.role !== "admin") return { ok: false, message: NOT_ADMIN, fieldErrors: {} };
  await setSession(result.data.token);
  redirect("/");
}

export async function demoLoginAction(): Promise<void> {
  const result = await runAction(() => api().demoLogin("admin"));
  if (!result.ok) redirect(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
