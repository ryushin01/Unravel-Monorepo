"use client";

import { levelLabel, type ProblemSummary } from "@unravel/domain";
import { Button, StatusMessage, TextAreaField, TextField } from "@unravel/ui";
import { useActionState, useEffect, useRef } from "react";
import { type CreateState, createAssessmentAction } from "../api/actions";
import styles from "./manage.module.scss";

export function CreateAssessmentForm({ problems }: { problems: ProblemSummary[] }) {
  const [state, action, pending] = useActionState<CreateState, FormData>(
    createAssessmentAction,
    null,
  );
  const summary = useRef<HTMLDivElement>(null);
  const errors = state && !state.ok ? state.fieldErrors : {};

  // 오류가 나면 오류 요약으로 초점을 옮긴다(요약 안의 링크로 각 칸에 갈 수 있다).
  useEffect(() => {
    if (state && !state.ok) summary.current?.focus();
  }, [state]);

  const fieldLinks: [string, string][] = [
    ["title", "제목"],
    ["durationMinutes", "응시 시간"],
    ["problemSlugs", "문제"],
    ["description", "안내"],
  ];

  return (
    <form action={action} className={styles.form} noValidate>
      {state && !state.ok ? (
        <div ref={summary} tabIndex={-1} className={styles.errorSummary} role="alert">
          <p>{state.message}</p>
          <ul>
            {fieldLinks
              .filter(([key]) => errors[key])
              .map(([key, label]) => (
                <li key={key}>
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
        requiredMark
        error={errors.title}
        placeholder="예: 2027 상반기 백엔드 코딩 테스트"
      />
      <TextField
        id="field-durationMinutes"
        label="응시 시간(분)"
        name="durationMinutes"
        type="number"
        inputMode="numeric"
        min={10}
        max={240}
        defaultValue={60}
        required
        requiredMark
        error={errors.durationMinutes}
        hint="10분 이상 240분 이하"
      />
      <fieldset
        id="field-problemSlugs"
        className={styles.fieldset}
        aria-describedby={errors.problemSlugs ? "problems-error" : "problems-hint"}
        aria-invalid={errors.problemSlugs ? true : undefined}
      >
        <legend>문제 고르기 (필수, 1~5개)</legend>
        <p id="problems-hint" className={styles.hint}>
          지원자는 고른 순서대로 문제를 봅니다. 응시 중에는 단계별 해설이 보이지 않습니다.
        </p>
        <ul className={styles.checks}>
          {problems.map((problem) => (
            <li key={problem.slug}>
              <label className={styles.check}>
                <input type="checkbox" name="problemSlugs" value={problem.slug} />
                <span>
                  {problem.title}
                  <span className={styles.meta}>
                    Lv.{problem.level} {levelLabel[problem.level]} · {problem.tags.join(", ")}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {errors.problemSlugs ? (
          <p id="problems-error" className={styles.error}>
            {errors.problemSlugs}
          </p>
        ) : null}
      </fieldset>
      <TextAreaField
        id="field-description"
        label="지원자 안내"
        name="description"
        error={errors.description}
        hint="응시 전에 보여 줄 안내(500자 이내)"
      />
      <StatusMessage>{pending ? "만드는 중…" : null}</StatusMessage>
      <Button type="submit" variant="primary" disabled={pending}>
        코딩 테스트 만들기
      </Button>
    </form>
  );
}
