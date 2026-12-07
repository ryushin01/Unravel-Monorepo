// 새 코딩 테스트를 만드는 폼입니다. 오류 요약, 필드별 오류, 문제 고르기(체크박스)가 있습니다.
"use client";

import type { Level, ProblemSummary } from "@unravel/domain";
import { Button, StatusMessage, TextAreaField, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type CreateState, createAssessmentAction } from "../api/actions";
import styles from "./manage.module.scss";
import { ProblemPicker } from "./problem-picker";

export function CreateAssessmentForm({
  problems,
  levels,
}: {
  problems: ProblemSummary[];
  // 난이도와 그 이름입니다(예: Lv.1 입문). 서버 화면이 만들어 넘깁니다.
  levels: { level: Level; label: string }[];
}) {
  // 폼과 서버 액션을 잇습니다.
  const [state, action, pending] = useActionState<CreateState, FormData>(
    createAssessmentAction,
    null,
  );
  // 오류 요약 상자를 가리키는 ref입니다.
  const summary = useRef<HTMLDivElement>(null);
  const errors = state && !state.ok ? state.fieldErrors : {};

  // 오류가 나면 오류 요약으로 초점을 옮깁니다. 요약 안의 링크로 각 칸에 바로 갈 수 있습니다.
  useEffect(() => {
    if (state && !state.ok) summary.current?.focus();
  }, [state]);

  // 오류 요약에 보일 [필드 이름, 화면 글자] 목록입니다. 화면의 칸 순서와 같습니다.
  const fieldLinks: [string, string][] = [
    ["title", "제목"],
    ["durationMinutes", "응시 시간"],
    ["problemSlugs", "문제"],
    ["description", "안내"],
  ];

  return (
    <form action={action} className={styles.form} noValidate>
      {/* 오류가 있을 때만 요약을 그립니다. tabIndex={-1}은 "Tab으로는 가지 않지만 코드로는 초점을 줄 수 있게" 합니다. */}
      {state && !state.ok ? (
        <div ref={summary} tabIndex={-1} className={styles.errorSummary} role="alert">
          <p>{state.message}</p>
          <ul>
            {fieldLinks
              // 오류가 있는 필드만 남깁니다.
              .filter(([key]) => errors[key])
              .map(([key, label]) => (
                <li key={key}>
                  {/* 링크의 #field-이름은 아래 입력칸의 id입니다. 누르면 그 칸으로 갑니다. */}
                  <a href={`#field-${key}`}>
                    {label}: {errors[key]}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ) : null}
      <TextField
        id="field-title"
        label="제목"
        name="title"
        required
        // requiredMark는 레이블 옆에 "(필수)" 글자를 붙입니다. 별표(*)만으로 알리지 않습니다.
        requiredMark
        error={errors.title}
        placeholder="예: 2027 상반기 백엔드 코딩 테스트"
      />
      <TextField
        id="field-durationMinutes"
        label="응시 시간(분)"
        name="durationMinutes"
        type="number"
        // inputMode="numeric"은 휴대폰에서 숫자 키보드를 띄웁니다.
        inputMode="numeric"
        min={10}
        max={240}
        defaultValue={60}
        required
        requiredMark
        error={errors.durationMinutes}
        hint="10분 이상 240분 이하"
      />
      {/* 문제 고르기는 찾기·순서 바꾸기가 있어 따로 된 컴포넌트입니다. */}
      <ProblemPicker problems={problems} levels={levels} error={errors.problemSlugs} />
      <TextAreaField
        id="field-description"
        label="지원자 안내"
        name="description"
        error={errors.description}
        hint="응시 전에 보여 줄 안내(500자 이내)"
      />
      {/* 진행 중 문구입니다. role="status"라 화면 읽기 프로그램이 읽어 줍니다. */}
      <StatusMessage>{pending ? "만드는 중…" : null}</StatusMessage>
      <Button type="submit" variant="primary" disabled={pending}>
        코딩 테스트 만들기
      </Button>
    </form>
  );
}
