"use client";

import { type Editorial, languageLabel } from "@unravel/domain";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "./button";
import styles from "./editorial-reveal.module.scss";
import { RichTextView } from "./rich-text";
import { ScrollRegion } from "./scroll-region";

export type EditorialRevealProps = {
  editorial: Editorial;
  /** 정답을 맞혔으면 확인 없이 바로 펼칠 수 있다. */
  solved?: boolean;
  /** 이전에 펼쳐 본 적이 있으면 펼친 채로 시작한다. */
  initialOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  headingLevel?: 3 | 4;
};

type Phase = "closed" | "confirming" | "open";

/**
 * 모범 답안 해설. 정답 코드가 그대로 나오므로 스포일러 경고를 먼저 보여 주고,
 * 정답을 맞혔거나 '해설 보기'를 한 번 더 확인한 뒤에만 펼친다. 펼치면 첫 소제목(접근 방법)으로 초점을 옮긴다.
 */
export function EditorialReveal({
  editorial,
  solved = false,
  initialOpen = false,
  onOpenChange,
  headingLevel = 3,
}: EditorialRevealProps) {
  const [phase, setPhase] = useState<Phase>(initialOpen ? "open" : "closed");
  const [focusTarget, setFocusTarget] = useState<"title" | "confirm" | "trigger" | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const warningId = useId();
  const Heading = headingLevel === 3 ? "h3" : "h4";

  useEffect(() => {
    if (focusTarget === "title") title.current?.focus();
    if (focusTarget === "confirm") confirm.current?.focus();
    if (focusTarget === "trigger") trigger.current?.focus();
    if (focusTarget) setFocusTarget(null);
  }, [focusTarget]);

  const open = () => {
    setPhase("open");
    setFocusTarget("title");
    onOpenChange?.(true);
  };
  const close = () => {
    setPhase("closed");
    setFocusTarget("trigger");
    onOpenChange?.(false);
  };

  if (phase !== "open") {
    return (
      <div className={styles.gate}>
        <p id={warningId} className={styles.warning}>
          <strong>스포일러 주의</strong>
          {solved
            ? " 정답을 맞혔습니다. 모범 답안과 풀이의 핵심이 그대로 나옵니다."
            : " 모범 답안 코드와 풀이의 핵심이 그대로 나옵니다. 먼저 스스로 풀어 보거나 단계별 해설을 펼쳐 보세요."}
        </p>
        {phase === "confirming" ? (
          <div className={styles.actions}>
            <Button ref={confirm} variant="primary" onClick={open} aria-describedby={warningId}>
              네, 해설을 봅니다
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                setPhase("closed");
                setFocusTarget("trigger");
              }}
            >
              아직 안 볼래요
            </Button>
          </div>
        ) : (
          <div className={styles.actions}>
            <Button
              ref={trigger}
              variant={solved ? "primary" : undefined}
              aria-describedby={warningId}
              onClick={() => {
                if (solved) open();
                else {
                  setPhase("confirming");
                  setFocusTarget("confirm");
                }
              }}
            >
              {solved ? "모범 답안 해설 펼치기" : "해설 보기"}
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <section className={styles.part}>
        <Heading ref={title} tabIndex={-1} className={styles.label}>
          접근 방법
        </Heading>
        <RichTextView doc={editorial.approach} headingOffset={3} />
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>핵심 아이디어</Heading>
        <RichTextView doc={editorial.keyIdea} headingOffset={3} />
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>시간·공간 복잡도</Heading>
        <dl className={styles.complexity}>
          <div>
            <dt>시간</dt>
            <dd>
              <code>{editorial.timeComplexity}</code>
            </dd>
          </div>
          <div>
            <dt>공간</dt>
            <dd>
              <code>{editorial.spaceComplexity}</code>
            </dd>
          </div>
        </dl>
        {editorial.complexityNote ? (
          <p className={styles.note}>{editorial.complexityNote}</p>
        ) : null}
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>흔한 실수</Heading>
        <ul className={styles.pitfalls}>
          {editorial.pitfalls.map((pitfall) => (
            <li key={pitfall}>{pitfall}</li>
          ))}
        </ul>
      </section>

      {editorial.modelAnswers.map((answer) => (
        <section key={answer.language} className={styles.part}>
          <Heading className={styles.label}>모범 답안 · {languageLabel[answer.language]}</Heading>
          <ScrollRegion
            label={`모범 답안 ${languageLabel[answer.language]} 코드`}
            className={styles.code}
          >
            <pre>
              <code>{answer.code}</code>
            </pre>
          </ScrollRegion>
        </section>
      ))}

      <div className={styles.actions}>
        <Button variant="quiet" onClick={close}>
          해설 접기
        </Button>
      </div>
    </div>
  );
}
