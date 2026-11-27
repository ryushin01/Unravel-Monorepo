"use client";

import { MarkdownView, TextAreaField } from "@unravel/ui";
import { type ReactNode, useEffect, useId, useState, useTransition } from "react";
import { previewMarkdownAction } from "../api/preview-action";
import styles from "./editor.module.scss";

const SYNTAX_HINT =
  "마크다운: ## 소제목, **굵게**, `코드`, 수식 $O(n \\log n)$, 표 | a | b |, 코드 블록 ```javascript";

/**
 * 마크다운 입력칸과 미리보기. 입력이 멈추면(0.4초) 서버에서 유저 웹과 같은 모양으로 그려 옆에 보여 준다.
 * headingOffset: 유저 웹에서 이 본문의 ##가 몇 단계 내려가 그려지는지(미리보기도 같게).
 */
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
  const previewId = useId();
  const [preview, setPreview] = useState<ReactNode>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(async () => {
        const result = await previewMarkdownAction({ source: value, headingOffset });
        if (result.ok) {
          setPreview(result.view);
          setPreviewError(null);
        } else setPreviewError(result.message);
      });
    }, 400);
    return () => clearTimeout(timer);
  }, [value, headingOffset]);

  return (
    <div className={styles.markdown}>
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
      <section className={styles.preview} aria-labelledby={previewId} aria-busy={pending}>
        <p id={previewId} className={styles.previewTitle}>
          {label} 미리보기
        </p>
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
