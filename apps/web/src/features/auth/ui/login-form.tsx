// 이메일·비밀번호 로그인 폼입니다.
"use client";

import { Button, StatusMessage, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type LoginState, loginAction } from "../api/actions";
import styles from "./auth.module.scss";

export function LoginForm({ next }: { next?: string }) {
  // 폼과 서버 액션을 잇습니다. state에는 서버가 돌려준 결과가 담깁니다.
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  // 두 입력칸을 가리키는 ref입니다. 오류가 난 칸으로 초점을 옮기는 데 씁니다.
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  // 실패했을 때만 필드별 오류가 있습니다. 아니면 빈 객체입니다.
  const errors = state && !state.ok ? state.fieldErrors : {};

  // 오류가 나면 첫 오류 칸으로 초점을 옮깁니다(WCAG: 오류를 찾기 쉽게).
  useEffect(() => {
    if (!state || state.ok) return;
    if (state.fieldErrors.email) email.current?.focus();
    // 이메일 오류가 아니면 비밀번호 칸으로 갑니다(이메일·비밀번호가 맞지 않는 경우 포함).
    else password.current?.focus();
  }, [state]);

  return (
    <form action={action} className={styles.form} noValidate>
      {/* 로그인 뒤 돌아갈 주소를 폼에 함께 실어 보냅니다. */}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <TextField
        ref={email}
        label="이메일"
        name="email"
        type="email"
        // autoComplete를 정확히 적으면 비밀번호 관리자가 알맞게 채워 줍니다.
        autoComplete="username"
        required
        // 오류 문구는 TextField가 aria-invalid와 aria-describedby로 입력칸에 이어 줍니다.
        error={errors.email}
      />
      <TextField
        ref={password}
        label="비밀번호"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      {/* 필드에 속하지 않는 전체 오류(예: 이메일 또는 비밀번호가 맞지 않음)입니다. */}
      <StatusMessage tone={state && !state.ok ? "danger" : "info"}>
        {state && !state.ok ? state.message : null}
      </StatusMessage>
      <Button type="submit" variant="primary" block disabled={pending}>
        {pending ? "로그인하는 중" : "로그인"}
      </Button>
    </form>
  );
}
