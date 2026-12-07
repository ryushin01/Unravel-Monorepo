// 모범 답안 해설 컴포넌트입니다. 정답 코드가 그대로 나오므로 스포일러 경고를 먼저 보여 주고,
// 정답을 맞혔거나 "해설 보기"를 한 번 더 확인한 뒤에만 펼칩니다. 펼치면 첫 소제목(접근 방법)으로 초점을 옮깁니다.
"use client";

import { type Editorial, type Language, languageLabel } from "@unravel/domain";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { inlineCode } from "../lib/inline-code";
import { Button } from "./button";
import styles from "./editorial-reveal.module.scss";
import { MarkdownView } from "./markdown-view";

// 화면이 받는 해설입니다. 글(접근 방법·핵심 아이디어·모범 답안 코드)은 서버에서 미리 그린 React 요소로 받습니다.
export type EditorialView = Omit<Editorial, "approach" | "keyIdea" | "modelAnswers"> & {
  approach: ReactNode;
  keyIdea: ReactNode;
  modelAnswers: { language: Language; content: ReactNode }[];
};

// 받는 값입니다.
export type EditorialRevealProps = {
  editorial: EditorialView;
  // 정답을 맞혔으면 확인 없이 바로 펼칠 수 있습니다.
  solved?: boolean;
  // 이전에 펼쳐 본 적이 있으면 펼친 채로 시작합니다.
  initialOpen?: boolean;
  // 펼치거나 접을 때 불립니다. 부모가 브라우저에 기억해 둘 때 씁니다.
  onOpenChange?: (open: boolean) => void;
  headingLevel?: 3 | 4;
};

// 세 가지 상태입니다: 접힘, 확인 중, 펼침. boolean 두 개 대신 글자 하나로 두면 "말이 안 되는 조합"이 생기지 않습니다.
type Phase = "closed" | "confirming" | "open";

export function EditorialReveal({
  editorial,
  solved = false,
  initialOpen = false,
  onOpenChange,
  headingLevel = 3,
}: EditorialRevealProps) {
  // 지금 상태입니다.
  const [phase, setPhase] = useState<Phase>(initialOpen ? "open" : "closed");
  // 다음에 초점을 줄 곳입니다. 상태가 바뀌어 화면이 다시 그려진 뒤에 옮깁니다.
  const [focusTarget, setFocusTarget] = useState<"title" | "confirm" | "trigger" | null>(null);
  // 초점을 줄 세 요소입니다: 첫 소제목, "네, 해설을 봅니다" 버튼, 처음 버튼.
  const title = useRef<HTMLHeadingElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  // 경고 문구의 id입니다. 버튼의 aria-describedby가 가리켜, 버튼에 초점이 가면 경고도 함께 읽힙니다.
  const warningId = useId();
  const Heading = headingLevel === 3 ? "h3" : "h4";

  // 화면이 다시 그려진 뒤 초점을 옮깁니다. 버튼이 사라지고 다른 버튼이 나타나도 초점이 문서 맨 위로 튀지 않습니다.
  useEffect(() => {
    if (focusTarget === "title") title.current?.focus();
    if (focusTarget === "confirm") confirm.current?.focus();
    if (focusTarget === "trigger") trigger.current?.focus();
    if (focusTarget) setFocusTarget(null);
  }, [focusTarget]);

  // 펼칩니다. 초점은 첫 소제목으로 보냅니다.
  const open = () => {
    setPhase("open");
    setFocusTarget("title");
    onOpenChange?.(true);
  };
  // 접습니다. 초점은 처음 버튼으로 되돌립니다(열었던 곳으로 돌아가기).
  const close = () => {
    setPhase("closed");
    setFocusTarget("trigger");
    onOpenChange?.(false);
  };

  // 아직 펼치지 않았으면 경고와 버튼만 보여 줍니다.
  if (phase !== "open") {
    return (
      <div className={styles.gate}>
        <p id={warningId} className={styles.warning}>
          <strong>스포일러 주의</strong>
          {/* 이미 푼 사람과 아직인 사람에게 다른 문구를 보여 줍니다. */}
          {solved
            ? " 정답을 맞혔습니다. 모범 답안과 풀이의 핵심이 그대로 나옵니다."
            : " 모범 답안 코드와 풀이의 핵심이 그대로 나옵니다. 먼저 스스로 풀어 보거나 단계별 해설을 펼쳐 보세요."}
        </p>
        {/* 확인 중이면 "네/아니요" 두 버튼을, 아니면 처음 버튼을 보여 줍니다. */}
        {phase === "confirming" ? (
          <div className={styles.actions}>
            {/* 확인 버튼입니다. 이 단계로 넘어오면 초점이 여기로 옵니다. */}
            <Button ref={confirm} variant="primary" onClick={open} aria-describedby={warningId}>
              네, 해설을 봅니다
            </Button>
            <Button
              variant="quiet"
              // 그만두면 접힌 상태로 돌아가고 초점은 처음 버튼으로 갑니다.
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
              // 이미 풀었으면 바로 펼치고, 아니면 한 번 더 묻는 단계로 갑니다.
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
      {/* 영역마다 <section>과 소제목을 둡니다. 첫 소제목은 펼친 직후 초점을 받도록 tabIndex={-1}을 줍니다. */}
      <section className={styles.part}>
        <Heading ref={title} tabIndex={-1} className={styles.label}>
          접근 방법
        </Heading>
        <MarkdownView>{editorial.approach}</MarkdownView>
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>핵심 아이디어</Heading>
        <MarkdownView>{editorial.keyIdea}</MarkdownView>
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>시간·공간 복잡도</Heading>
        {/* 복잡도는 "이름 – 값" 묶음이라 <dl>로 그립니다. */}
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
        {/* 복잡도 설명은 있을 때만 그립니다. */}
        {editorial.complexityNote ? (
          <p className={styles.note}>{inlineCode(editorial.complexityNote)}</p>
        ) : null}
      </section>

      <section className={styles.part}>
        <Heading className={styles.label}>흔한 실수</Heading>
        <ul className={styles.pitfalls}>
          {/* 흔한 실수 목록입니다. 문장이 서로 다르므로 문장 자체를 key로 씁니다. */}
          {editorial.pitfalls.map((pitfall) => (
            <li key={pitfall}>{inlineCode(pitfall)}</li>
          ))}
        </ul>
      </section>

      {/* 언어마다 모범 답안 하나씩입니다(지금은 JavaScript). */}
      {editorial.modelAnswers.map((answer) => (
        <section key={answer.language} className={styles.part}>
          <Heading className={styles.label}>모범 답안 · {languageLabel[answer.language]}</Heading>
          <MarkdownView>{answer.content}</MarkdownView>
        </section>
      ))}

      {/* 다시 접는 버튼입니다. */}
      <div className={styles.actions}>
        <Button variant="quiet" onClick={close}>
          해설 접기
        </Button>
      </div>
    </div>
  );
}
