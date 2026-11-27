"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import styles from "./code-editor.module.scss";

export type CodeEditorProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** 글자 크기(px) */
  fontSize?: number;
  readOnly?: boolean;
  minRows?: number;
  /** 오류 문구. 있으면 aria-invalid와 설명으로 이어진다. */
  error?: string;
};

const INDENT = "  ";

/**
 * 코드 입력칸. Tab은 들여쓰기(Shift+Tab은 내어쓰기)로 쓰고,
 * Esc를 누른 다음의 Tab은 원래대로 다음 요소로 초점을 옮긴다(키보드 함정 방지, WCAG 2.1.2).
 */
export function CodeEditor({
  label,
  value,
  onChange,
  fontSize = 14,
  readOnly = false,
  minRows = 14,
  error,
}: CodeEditorProps) {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const [tabEscapes, setTabEscapes] = useState(false);
  const lines = Math.max(value.split("\n").length, minRows);

  const replaceSelection = (start: number, end: number, text: string, caret: number) => {
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => area.current?.setSelectionRange(caret, caret));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    if (event.key === "Escape") {
      setTabEscapes(true);
      return;
    }
    if (event.key !== "Tab" || tabEscapes) return;
    event.preventDefault();
    const { selectionStart: start, selectionEnd: end } = event.currentTarget;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    if (event.shiftKey) {
      if (value.slice(lineStart, lineStart + INDENT.length) === INDENT) {
        replaceSelection(
          lineStart,
          lineStart + INDENT.length,
          "",
          Math.max(lineStart, start - INDENT.length),
        );
      }
      return;
    }
    replaceSelection(start, end, INDENT, start + INDENT.length);
  };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        <span id={`${id}-help`} className={styles.help}>
          {tabEscapes ? "Tab: 다음 요소로 이동" : "Tab: 들여쓰기 · Esc 다음 Tab: 빠져나가기"}
        </span>
      </div>
      <div className={styles.frame} style={{ fontSize }}>
        <div ref={gutter} className={styles.gutter} aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 줄 번호는 순서 자체가 값이다.
            <span key={i}>{i + 1}</span>
          ))}
        </div>
        <textarea
          ref={area}
          id={id}
          className={styles.area}
          value={value}
          rows={lines}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          readOnly={readOnly}
          aria-describedby={error ? `${id}-error ${id}-help` : `${id}-help`}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => setTabEscapes(false)}
          onScroll={(event) => {
            if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop;
          }}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
