// 코드 입력칸입니다. 줄 번호가 있는 <textarea>로, Tab 키를 들여쓰기로 씁니다.
"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import styles from "./code-editor.module.scss";

// 받는 값입니다.
export type CodeEditorProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  // 글자 크기(px)입니다.
  fontSize?: number;
  readOnly?: boolean;
  minRows?: number;
  // 오류 문구입니다. 있으면 aria-invalid와 설명으로 이어집니다.
  error?: string;
};

// 들여쓰기 한 번은 공백 두 칸입니다.
const INDENT = "  ";

// Tab은 들여쓰기, Shift+Tab은 내어쓰기입니다.
// 그런데 Tab을 가로채면 키보드 사용자가 이 칸에서 빠져나갈 수 없습니다(키보드 함정, WCAG 2.1.2). 그래서 Esc를 누른 다음의 Tab은 원래대로 다음 요소로 초점을 옮깁니다.
export function CodeEditor({
  label,
  value,
  onChange,
  fontSize = 14,
  readOnly = false,
  minRows = 14,
  error,
}: CodeEditorProps) {
  // 레이블·도움말·오류 문구를 입력칸과 이어 줄 고유 id입니다.
  const id = useId();
  // 입력칸과 줄 번호 영역의 요소입니다.
  const area = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  // Esc를 눌러 "Tab이 빠져나가는 상태"인지입니다.
  const [tabEscapes, setTabEscapes] = useState(false);
  // 줄 번호를 몇 줄까지 그릴지입니다. 내용이 짧아도 최소 줄 수만큼은 보여 줍니다.
  const lines = Math.max(value.split("\n").length, minRows);

  // 선택한 범위를 다른 글자로 바꾸고 커서를 옮깁니다.
  const replaceSelection = (start: number, end: number, text: string, caret: number) => {
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    // 값이 바뀐 화면이 그려진 뒤에 커서를 놓습니다. 바로 놓으면 React가 다시 그리면서 커서가 맨 끝으로 갑니다.
    requestAnimationFrame(() => area.current?.setSelectionRange(caret, caret));
  };

  // 키를 눌렀을 때입니다.
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    // Esc를 누르면 다음 Tab은 가로채지 않습니다.
    if (event.key === "Escape") {
      setTabEscapes(true);
      return;
    }
    // Tab이 아니거나 빠져나가는 상태면 브라우저의 기본 동작에 맡깁니다.
    if (event.key !== "Tab" || tabEscapes) return;
    // 초점이 옮겨 가는 기본 동작을 막고 들여쓰기를 합니다.
    event.preventDefault();
    const { selectionStart: start, selectionEnd: end } = event.currentTarget;
    // 커서가 있는 줄의 시작 위치를 찾습니다.
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    // Shift+Tab: 줄 맨 앞이 공백 두 칸이면 지웁니다.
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
    // Tab: 커서 자리에 공백 두 칸을 넣습니다.
    replaceSelection(start, end, INDENT, start + INDENT.length);
  };

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        {/* <label htmlFor>로 레이블과 입력칸을 이어 줍니다. 레이블을 눌러도 입력칸에 초점이 갑니다. */}
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {/* 지금 Tab이 무엇을 하는지 알려 주는 도움말입니다. 입력칸의 aria-describedby가 이 글을 가리킵니다. */}
        <span id={`${id}-help`} className={styles.help}>
          {tabEscapes ? "Tab: 다음 요소로 이동" : "Tab: 들여쓰기 · Esc 다음 Tab: 빠져나가기"}
        </span>
      </div>
      <div className={styles.frame} style={{ fontSize }}>
        {/* 줄 번호는 꾸밈이라 화면 읽기 프로그램에는 숨깁니다. */}
        <div ref={gutter} className={styles.gutter} aria-hidden="true">
          {Array.from({ length: lines }, (_, i) => (
            // 줄 번호는 순서 자체가 값이라 순번을 key로 씁니다.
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
          // 코드에는 맞춤법 검사, 자동 대문자, 자동 완성, 자동 고침이 방해되므로 모두 끕니다.
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          readOnly={readOnly}
          // 오류가 있으면 오류 문구와 도움말을, 없으면 도움말만 설명으로 잇습니다.
          aria-describedby={error ? `${id}-error ${id}-help` : `${id}-help`}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          // 입력칸을 떠나면 Tab을 다시 들여쓰기로 되돌립니다.
          onBlur={() => setTabEscapes(false)}
          // 입력칸을 스크롤하면 줄 번호도 같은 만큼 움직입니다.
          onScroll={(event) => {
            if (gutter.current) gutter.current.scrollTop = event.currentTarget.scrollTop;
          }}
        />
      </div>
      {/* 오류 문구는 있을 때만 그립니다. */}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
