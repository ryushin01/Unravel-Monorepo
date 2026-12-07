// 로그인·둘러보기·로그아웃 서버 액션입니다.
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

// 로그인 폼의 상태입니다.
export type LoginState = ActionResult<null> | null;

// 이메일과 비밀번호로 로그인합니다.
export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const result = await runAction(() =>
    // 폼 값을 그대로 넘깁니다. 모양 검사(이메일 형식 등)는 서비스가 zod로 합니다.
    api().login({ email: form.get("email"), password: form.get("password") }),
  );
  // 실패하면 필드별 오류가 담긴 결과를 폼에 돌려줍니다.
  if (!result.ok) return result;
  // 성공하면 토큰을 쿠키에 넣습니다.
  await setSession(result.data.token);
  // 돌아갈 주소가 안전하면 그곳으로, 아니면 역할의 첫 화면으로 보냅니다.
  redirect(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

// 공개 데모의 "○○로 둘러보기" 버튼입니다. 비밀번호 없이 데모 계정으로 들어갑니다.
export async function demoLoginAction(form: FormData): Promise<void> {
  const role = form.get("role");
  const result = await runAction(() => api().demoLogin(role));
  // 실패하면(데모 모드가 아님 등) 로그인 화면에 문구를 보여 줍니다. 주소에 넣으므로 인코딩합니다.
  if (!result.ok) redirect(`/login?error=${encodeURIComponent(result.message)}`);
  await setSession(result.data.token);
  redirect(safeNext(form.get("next")) ?? homeOf[result.data.user.role]);
}

// 로그아웃하고 첫 화면으로 갑니다.
export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
