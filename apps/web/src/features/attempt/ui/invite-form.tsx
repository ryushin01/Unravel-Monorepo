"use client";

import { Button, StatusMessage, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type StartState, startAttemptAction } from "../api/actions";
import styles from "./attempt.module.scss";

export function InviteForm({ defaultCode }: { defaultCode?: string }) {
  const [state, action, pending] = useActionState<StartState, FormData>(startAttemptAction, null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state && !state.ok) input.current?.focus();
  }, [state]);
  const error = state && !state.ok ? (state.fieldErrors.code ?? state.message) : undefined;
  return (
    <form action={action} className={styles.invite} noValidate>
      <TextField
        ref={input}
        label="초대 코드"
        name="code"
        defaultValue={defaultCode}
        autoComplete="off"
        maxLength={6}
        hint="기업에서 받은 영문·숫자 6자 코드입니다. 데모 코드: BYEOL1"
        error={error}
        required
      />
      <StatusMessage tone={state && !state.ok ? "danger" : "info"}>
        {state && !state.ok ? state.message : null}
      </StatusMessage>
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? "확인하는 중" : "응시 시작"}
      </Button>
    </form>
  );
}
