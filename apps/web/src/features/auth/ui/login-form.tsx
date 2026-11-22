"use client";

import { Button, StatusMessage, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type LoginState, loginAction } from "../api/actions";
import styles from "./auth.module.scss";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  const errors = state && !state.ok ? state.fieldErrors : {};

  // 오류가 나면 첫 오류 칸으로 초점을 옮긴다.
  useEffect(() => {
    if (!state || state.ok) return;
    if (state.fieldErrors.email) email.current?.focus();
    else password.current?.focus();
  }, [state]);

  return (
    <form action={action} className={styles.form} noValidate>
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <TextField
        ref={email}
        label="이메일"
        name="email"
        type="email"
        autoComplete="username"
        required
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
      <StatusMessage tone={state && !state.ok ? "danger" : "info"}>
        {state && !state.ok ? state.message : null}
      </StatusMessage>
      <Button type="submit" variant="primary" block disabled={pending}>
        {pending ? "로그인하는 중" : "로그인"}
      </Button>
    </form>
  );
}
