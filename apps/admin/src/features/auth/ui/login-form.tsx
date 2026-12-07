// 운영자 로그인 폼입니다. 훅을 쓰므로 클라이언트 컴포넌트입니다.
"use client";

import { Button, StatusMessage, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type LoginState, loginAction } from "../api/actions";
import styles from "./auth.module.scss";

export function LoginForm() {
  // useActionState는 폼과 서버 액션을 이어 주는 React 19 훅입니다. [결과 상태, 폼에 넣을 action, 진행 중인지]를 돌려줍니다.
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, null);
  // 오류가 났을 때 초점을 옮기려고 두 입력칸의 요소를 ref로 잡아 둡니다.
  const email = useRef<HTMLInputElement>(null);
  const password = useRef<HTMLInputElement>(null);
  // 실패했을 때만 칸별 오류를 꺼내고, 아니면 빈 객체를 씁니다.
  const errors = state && !state.ok ? state.fieldErrors : {};

  // 서버가 오류를 돌려주면 첫 오류 칸으로 초점을 옮깁니다. 화면 읽기 프로그램 사용자가 어디를 고쳐야 하는지 바로 알 수 있습니다.
  useEffect(() => {
    // 아직 제출하지 않았거나 성공했으면 할 일이 없습니다.
    if (!state || state.ok) return;
    // 이메일 칸에 오류가 있으면 이메일로, 아니면(비밀번호가 틀렸거나 전체 오류) 비밀번호 칸으로 갑니다.
    if (state.fieldErrors.email) email.current?.focus();
    else password.current?.focus();
  }, [state]);

  return (
    // noValidate는 브라우저의 기본 말풍선 검증을 끕니다. 서버가 돌려주는 한국어 문구를 같은 모양으로 보여 주기 위해서입니다.
    <form action={action} className={styles.form} noValidate>
      <TextField
        // React 19부터 ref는 보통 prop처럼 넘깁니다(forwardRef가 필요 없습니다).
        ref={email}
        label="이메일"
        name="email"
        type="email"
        // autoComplete는 비밀번호 관리 프로그램이 어떤 칸인지 알아보게 합니다.
        autoComplete="username"
        required
        // error를 주면 TextField가 aria-invalid와 오류 문구 연결(aria-describedby)을 붙입니다.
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
      {/* 칸에 속하지 않는 전체 오류(예: 이메일 또는 비밀번호가 맞지 않음)를 알리는 자리입니다. 처음부터 그려 둡니다. */}
      <StatusMessage tone={state && !state.ok ? "danger" : "info"}>
        {state && !state.ok ? state.message : null}
      </StatusMessage>
      {/* 진행 중에는 버튼을 막아 두 번 눌리지 않게 하고, 글자로도 알립니다. */}
      <Button type="submit" variant="primary" block disabled={pending}>
        {pending ? "로그인하는 중" : "로그인"}
      </Button>
    </form>
  );
}
