// 마크다운 입력칸과 미리보기를 나란히 보여 주는 컴포넌트입니다. 입력이 0.4초 멈추면 유저 웹과 같은 모양으로 그려 옆에 보여 줍니다.
"use client";

import { MarkdownView, TextAreaField } from "@unravel/ui";
import { type ReactNode, useEffect, useId, useState, useTransition } from "react";
import { previewMarkdownAction } from "../api/preview-action";
import styles from "./editor.module.scss";

// 입력칸 아래에 늘 보여 주는 문법 안내입니다.
const SYNTAX_HINT =
  "마크다운: ## 소제목, **굵게**, `코드`, 수식 $O(n \\log n)$, 표 | a | b |, 코드 블록 ```javascript";

/**
 * 마크다운 입력칸과 미리보기. 입력이 멈추면(0.4초) 서버에서 유저 웹과 같은 모양으로 그려 옆에 보여 준다.
 * headingOffset: 유저 웹에서 이 본문의 ##가 몇 단계 내려가 그려지는지(미리보기도 같게).
 */
// headingOffset은 유저 웹에서 이 본문의 ##가 몇 단계 내려가 그려지는지입니다. 미리보기도 같게 그립니다.
export function MarkdownField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  headingOffset,
  rows = 8,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  headingOffset: number;
  rows?: number;
}) {
  // useId는 이 컴포넌트만의 고유한 id를 만들어 줍니다. 같은 컴포넌트를 여러 번 써도 id가 겹치지 않습니다.
  const previewId = useId();
  // 서버가 그려 준 미리보기(React 요소)입니다.
  const [preview, setPreview] = useState<ReactNode>(null);
  // 미리보기를 그리지 못했을 때의 문구입니다.
  const [previewError, setPreviewError] = useState<string | null>(null);
  // 미리보기를 그리는 중인지(pending)와 그 일을 시작하는 함수입니다. 그리는 동안에도 입력은 막히지 않습니다.
  const [pending, startTransition] = useTransition();

  // 입력값(value)이나 제목 단계(headingOffset)가 바뀔 때마다 실행됩니다(맨 아래의 의존성 배열).
  useEffect(() => {
    // 바로 요청하지 않고 0.4초 기다립니다. 글자를 칠 때마다 서버를 부르지 않기 위한 방법(디바운스)입니다.
    const timer = setTimeout(() => {
      startTransition(async () => {
        // 서버 액션으로 미리보기를 요청합니다.
        const result = await previewMarkdownAction({ source: value, headingOffset });
        if (result.ok) {
          setPreview(result.view);
          setPreviewError(null);
        } else setPreviewError(result.message);
      });
    }, 400);
    // 0.4초가 지나기 전에 값이 또 바뀌면 이전 예약을 취소합니다. Effect가 돌려주는 함수는 다음 실행 직전과 화면을 떠날 때 불립니다.
    return () => clearTimeout(timer);
  }, [value, headingOffset]);

  return (
    <div className={styles.markdown}>
      {/* 여러 줄 입력칸입니다. 코드와 수식을 쓰는 칸이라 맞춤법 검사(spellCheck)를 끕니다. */}
      <TextAreaField
        id={id}
        label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        error={error}
        hint={hint ? `${hint} ${SYNTAX_HINT}` : SYNTAX_HINT}
        rows={rows}
        spellCheck={false}
        className={styles.markdownInput}
      />
      {/* aria-busy는 "이 영역은 지금 바뀌는 중"이라고 알립니다. 그리는 동안 화면 읽기 프로그램이 중간 상태를 읽지 않습니다. */}
      <section className={styles.preview} aria-labelledby={previewId} aria-busy={pending}>
        <p id={previewId} className={styles.previewTitle}>
          {label} 미리보기
        </p>
        {/* 오류가 있으면 오류를, 내용이 있으면 미리보기를, 비어 있으면 안내를 보여 줍니다. */}
        {previewError ? (
          <p className={styles.previewError}>{previewError}</p>
        ) : value.trim() ? (
          <MarkdownView>{preview}</MarkdownView>
        ) : (
          <p className={styles.previewEmpty}>입력하면 유저 웹과 같은 모양으로 여기에 보입니다.</p>
        )}
      </section>
    </div>
  );
}
