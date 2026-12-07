// 초대 코드를 넣고 응시를 시작하는 폼입니다.
"use client";

import { Button, StatusMessage, TextField } from "@unravel/ui";
// useActionState는 폼과 서버 액션을 이어 주는 훅입니다. [지금 상태, 폼에 넘길 action, 진행 중인지]를 돌려줍니다.
import { useActionState, useEffect, useRef } from "react";
import { type StartState, startAttemptAction } from "../api/actions";
import styles from "./attempt.module.scss";

export function InviteForm({ defaultCode }: { defaultCode?: string }) {
  // 처음 상태는 null입니다. 제출하면 startAttemptAction이 돌려준 값이 state가 됩니다.
  const [state, action, pending] = useActionState<StartState, FormData>(startAttemptAction, null);
  // 입력칸을 가리키는 ref입니다.
  const input = useRef<HTMLInputElement>(null);
  // 오류가 나면 입력칸으로 초점을 옮깁니다. 화면 읽기 프로그램이 오류 문구를 이어서 읽어 줍니다.
  useEffect(() => {
    if (state && !state.ok) input.current?.focus();
  }, [state]);
  // 필드 오류가 있으면 그것을, 없으면 전체 문구를 입력칸 아래에 보여 줍니다.
  const error = state && !state.ok ? (state.fieldErrors.code ?? state.message) : undefined;
  return (
    // noValidate는 브라우저의 기본 말풍선 검증을 끕니다. 서버가 돌려주는 한국어 문구를 같은 모양으로 보여 주기 위해서입니다.
    <form action={action} className={styles.invite} noValidate>
      <TextField
        // ref를 prop으로 넘깁니다. TextField가 안쪽 <input>에 전합니다.
        ref={input}
        label="초대 코드"
        name="code"
        defaultValue={defaultCode}
        autoComplete="off"
        maxLength={6}
        // 도움말은 aria-describedby로 입력칸과 이어져, 초점이 가면 함께 읽힙니다.
        hint="기업에서 받은 영문·숫자 6자 코드입니다. 데모 코드: BYEOL1"
        error={error}
        required
      />
      {/* 전체 오류 문구입니다. 오류일 때는 role="alert"가 되어 바로 읽힙니다. */}
      <StatusMessage tone={state && !state.ok ? "danger" : "info"}>
        {state && !state.ok ? state.message : null}
      </StatusMessage>
      {/* 진행 중에는 버튼을 막아 두 번 눌리지 않게 하고 글자로도 알립니다. */}
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? "확인하는 중" : "응시 시작"}
      </Button>
    </form>
  );
}
