"use client";

import { createStepRevealer, type RevealState } from "@unravel/domain";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "./button";
import { MarkdownView } from "./markdown-view";
import styles from "./step-reveal.module.scss";

/** 단계 제목과 서버에서 미리 그린 본문 */
export type StepView = { title: string; content: ReactNode };

export type StepRevealProps = {
  steps: StepView[];
  /** 처음에 펼쳐 둘 단계 수(이전에 본 만큼) */
  initialRevealed?: number;
  onRevealChange?: (count: number) => void;
  headingLevel?: 3 | 4;
};

/**
 * 단계별 텍스트 해설. 한 단계씩 펼치고, 새로 펼친 단계 제목으로 초점을 옮긴다.
 * 이미 펼친 단계는 접히지 않는다(되돌리기는 '처음부터 다시').
 * 펼치는 흐름은 `@unravel/domain`의 제너레이터(`stepReveal`)가 정하고, 이 컴포넌트는 그 상태를 그린다.
 * `steps`가 바뀌면 `key`를 바꿔 새로 시작한다.
 */
export function StepReveal({
  steps,
  initialRevealed = 0,
  onRevealChange,
  headingLevel = 3,
}: StepRevealProps) {
  const [revealer] = useState(() => createStepRevealer(steps, initialRevealed));
  const [view, setView] = useState(() => revealer.state);
  const { revealed, visible, next } = view;
  const [moveFocus, setMoveFocus] = useState(false);
  const lastHeading = useRef<HTMLHeadingElement>(null);
  const Heading = headingLevel === 3 ? "h3" : "h4";

  useEffect(() => {
    if (moveFocus) {
      lastHeading.current?.focus();
      setMoveFocus(false);
    }
  }, [moveFocus]);

  const update = (state: RevealState<StepView>) => {
    setView(state);
    onRevealChange?.(state.revealed);
    setMoveFocus(state.revealed > 0);
  };

  return (
    <div className={styles.root}>
      <ol className={styles.track} aria-label="해설 진행">
        {steps.map((step, index) => (
          <li key={step.title} className={index < revealed ? styles.dotOn : styles.dot}>
            <span className={styles.srOnly}>
              {index + 1}단계 {step.title} {index < revealed ? "펼침" : "아직 안 봄"}
            </span>
          </li>
        ))}
      </ol>

      {revealed === 0 ? (
        <p className={styles.lead}>
          먼저 스스로 풀어 보고, 막히는 곳에서 한 단계씩 펼쳐 보세요. 정답 코드는 마지막 단계에
          있습니다.
        </p>
      ) : null}

      <div className={styles.steps}>
        {visible.map((step, index) => (
          <article key={step.title} className={styles.step}>
            <Heading
              ref={index === revealed - 1 ? lastHeading : undefined}
              tabIndex={-1}
              className={styles.title}
            >
              <span className={styles.number}>{String(index + 1).padStart(2, "0")}</span>
              {step.title}
            </Heading>
            <MarkdownView>{step.content}</MarkdownView>
          </article>
        ))}
      </div>

      <div className={styles.actions}>
        {next ? (
          <Button variant="primary" onClick={() => update(revealer.advance())}>
            {revealed + 1}단계 보기 · {next.title}
          </Button>
        ) : (
          <p className={styles.done}>모든 단계를 펼쳤습니다.</p>
        )}
        {revealed > 0 ? (
          <Button variant="quiet" onClick={() => update(revealer.reset())}>
            처음부터 다시
          </Button>
        ) : null}
      </div>
      <p role="status" className={styles.srOnly}>
        {revealed > 0 ? `${steps.length}단계 가운데 ${revealed}단계까지 펼쳤습니다.` : ""}
      </p>
    </div>
  );
}
