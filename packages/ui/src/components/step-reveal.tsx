// 단계별 텍스트 해설 컴포넌트입니다. 한 단계씩 펼치고, 새로 펼친 단계의 제목으로 초점을 옮깁니다.
// 이미 펼친 단계는 접히지 않습니다(되돌리기는 '처음부터 다시'뿐).
// 펼치는 흐름은 @unravel/domain의 제너레이터(stepReveal)가 정하고, 이 컴포넌트는 그 상태를 그리기만 합니다.
"use client";

import { createStepRevealer, pad2, type RevealState } from "@unravel/domain";
// startTransition 안에서 바뀐 화면만 ViewTransition이 움직임을 붙입니다(React 19.3).
import {
  type ReactNode,
  startTransition,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { Button } from "./button";
import { MarkdownView } from "./markdown-view";
import styles from "./step-reveal.module.scss";

// 단계 하나입니다: 제목과, 서버에서 미리 그린 본문(React 요소).
export type StepView = { title: string; content: ReactNode };

// 받는 값입니다.
export type StepRevealProps = {
  steps: StepView[];
  // 처음에 펼쳐 둘 단계 수입니다(이전에 본 만큼).
  initialRevealed?: number;
  // 펼친 단계 수가 바뀔 때 불립니다. 부모가 브라우저에 기억해 둘 때 씁니다.
  onRevealChange?: (count: number) => void;
  // 단계 제목의 단계(h3 또는 h4)입니다. 페이지 구조에 맞게 고릅니다.
  headingLevel?: 3 | 4;
};

// steps가 바뀌면 부모가 key를 바꿔 이 컴포넌트를 새로 시작하게 합니다.
export function StepReveal({
  steps,
  initialRevealed = 0,
  onRevealChange,
  headingLevel = 3,
}: StepRevealProps) {
  // 흐름을 다루는 객체는 처음 한 번만 만듭니다(useState에 함수를 넘기면 처음에만 실행됩니다).
  const [revealer] = useState(() => createStepRevealer(steps, initialRevealed));
  // 화면에 그릴 지금 상태입니다.
  const [view, setView] = useState(() => revealer.state);
  // 펼친 수, 보이는 단계들, 다음에 펼칠 단계를 꺼냅니다.
  const { revealed, visible, next } = view;
  // 새로 펼친 뒤 초점을 옮겨야 하는지입니다.
  const [moveFocus, setMoveFocus] = useState(false);
  // 가장 최근에 펼친 단계의 제목 요소입니다.
  const lastHeading = useRef<HTMLHeadingElement>(null);
  // 변수에 태그 이름을 담아 <Heading>으로 씁니다.
  const Heading = headingLevel === 3 ? "h3" : "h4";

  // 화면이 다시 그려진 뒤(새 단계가 DOM에 들어온 뒤) 그 단계의 제목으로 초점을 옮깁니다.
  // 화면 읽기 프로그램 사용자는 초점이 간 곳부터 새 내용을 읽을 수 있습니다.
  useEffect(() => {
    if (moveFocus) {
      lastHeading.current?.focus();
      setMoveFocus(false);
    }
  }, [moveFocus]);

  // 새 상태를 반영하고, 부모에게 알리고, 초점을 옮기라고 표시합니다.
  const update = (state: RevealState<StepView>) => {
    // 화면 갱신을 전환(transition)으로 표시해, 새로 펼친 단계에 등장 움직임이 붙게 합니다.
    // 초점 이동 표시도 같은 전환 안에서 바꿔야, 새 단계 제목이 그려진 뒤에 초점을 옮깁니다.
    startTransition(() => {
      setView(state);
      setMoveFocus(state.revealed > 0);
    });
    onRevealChange?.(state.revealed);
  };

  return (
    <div className={styles.root}>
      {/* 진행 점입니다. 눈에는 점으로, 화면 읽기 프로그램에는 "몇 단계 · 펼침/아직 안 봄"이라는 글자로 전합니다. */}
      <ol className={styles.track} aria-label="해설 진행">
        {steps.map((step, index) => (
          <li key={step.title} className={index < revealed ? styles.dotOn : styles.dot}>
            <span className="visuallyHidden">
              {index + 1}단계 {step.title} {index < revealed ? "펼침" : "아직 안 봄"}
            </span>
          </li>
        ))}
      </ol>

      {/* 아직 하나도 펼치지 않았을 때의 안내입니다. */}
      {revealed === 0 ? (
        <p className={styles.lead}>
          먼저 스스로 풀어 보고, 막히는 곳에서 한 단계씩 펼쳐 보세요. 정답 코드는 마지막 단계에
          있습니다.
        </p>
      ) : null}

      <div className={styles.steps}>
        {/* 펼친 단계만 그립니다. */}
        {visible.map((step, index) => (
          // 새로 펼친 단계만 서서히 나타납니다(enter·exit). 이미 있던 단계는 움직이지 않습니다(default="none").
          // 움직임 줄이기 설정에서는 global.scss가 ::view-transition-* 움직임을 끕니다.
          <ViewTransition key={step.title} enter="auto" exit="auto" default="none">
            <article className={styles.step}>
              <Heading
                // 가장 최근에 펼친 단계의 제목에만 ref를 겁니다. React 19에서는 ref를 보통 prop처럼 넘깁니다.
                ref={index === revealed - 1 ? lastHeading : undefined}
                // tabIndex={-1}은 "Tab으로는 멈추지 않지만 코드로는 초점을 줄 수 있게" 합니다.
                tabIndex={-1}
                className={styles.title}
              >
                <span className={styles.number}>{pad2(index + 1)}</span>
                {step.title}
              </Heading>
              <MarkdownView>{step.content}</MarkdownView>
            </article>
          </ViewTransition>
        ))}
      </div>

      <div className={styles.actions}>
        {/* 다음 단계가 있으면 "N단계 보기" 버튼을, 없으면 다 펼쳤다는 문구를 보여 줍니다. */}
        {next ? (
          <Button variant="primary" onClick={() => update(revealer.advance())}>
            {revealed + 1}단계 보기 · {next.title}
          </Button>
        ) : (
          <p className={styles.done}>모든 단계를 펼쳤습니다.</p>
        )}
        {/* 한 단계라도 펼쳤을 때만 "처음부터 다시"를 보여 줍니다. */}
        {revealed > 0 ? (
          <Button variant="quiet" onClick={() => update(revealer.reset())}>
            처음부터 다시
          </Button>
        ) : null}
      </div>
      {/* 눈에는 보이지 않는 알림 자리입니다. 단계를 펼칠 때마다 화면 읽기 프로그램이 진행 상황을 읽어 줍니다. */}
      <p role="status" className="visuallyHidden">
        {revealed > 0 ? `${steps.length}단계 가운데 ${revealed}단계까지 펼쳤습니다.` : ""}
      </p>
    </div>
  );
}
