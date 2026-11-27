"use client";

import type { AttemptView } from "@unravel/domain";
import { LevelBadge, MarkdownView } from "@unravel/ui";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Countdown, FinishButton } from "@/features/attempt";
import { SolveWorkspace } from "@/features/solve";
import styles from "./attempt.module.scss";

/** 응시 화면: 문제 탭, 남은 시간, 문제별 최고 점수, 제출 마치기 */
/** statements: 서버에서 미리 그린 문제 설명(문제 주소 이름별) */
export function AttemptWorkspace({
  view,
  statements,
}: {
  view: AttemptView;
  statements: Record<string, ReactNode>;
}) {
  const [index, setIndex] = useState(0);
  const [expired, setExpired] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();
  const finished = Boolean(view.attempt.finishedAt);
  const locked = finished || expired;
  const problem = view.problems[index];

  const onKeyDown = (event: KeyboardEvent) => {
    const last = view.problems.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last
          ? 0
          : index + 1
        : event.key === "ArrowLeft"
          ? index === 0
            ? last
            : index - 1
          : null;
    if (next === null) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={styles.workspace}>
      <div className={styles.bar}>
        {finished ? (
          <p className={styles.done}>응시를 마쳤습니다. 점수 {view.attempt.score}점</p>
        ) : (
          <Countdown deadline={view.attempt.deadline} onExpire={() => setExpired(true)} />
        )}
        <p className={styles.score}>
          현재 점수 <strong>{view.attempt.score}</strong> / 100
        </p>
        {!locked ? <FinishButton attemptId={view.attempt.id} /> : null}
      </div>

      <div role="tablist" aria-label="문제" className={styles.tabs} onKeyDown={onKeyDown}>
        {view.problems.map((p, i) => {
          const best = view.best[p.slug];
          return (
            <button
              key={p.slug}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${p.slug}`}
              aria-selected={i === index}
              aria-controls={`panel-${p.slug}`}
              tabIndex={i === index ? 0 : -1}
              className={styles.tab}
              onClick={() => setIndex(i)}
            >
              <span className={styles.tabNo}>{String(i + 1).padStart(2, "0")}</span>
              {p.title}
              <span className={styles.tabBest}>
                {best ? `${best.passed}/${best.total}` : "미제출"}
              </span>
            </button>
          );
        })}
      </div>

      {problem ? (
        <div
          role="tabpanel"
          id={`panel-${problem.slug}`}
          aria-labelledby={`tab-${problem.slug}`}
          className={styles.panel}
        >
          <section className={styles.statement} aria-label="문제 설명">
            <h2 className={styles.title}>{problem.title}</h2>
            <LevelBadge level={problem.level} />
            <MarkdownView>{statements[problem.slug]}</MarkdownView>
          </section>
          <SolveWorkspace
            slug={problem.slug}
            starterCode={problem.starterCode}
            examples={problem.examples}
            hiddenCount={problem.hiddenCount}
            timeLimitMs={problem.timeLimitMs}
            canSubmit
            loginHref="/login"
            attemptId={view.attempt.id}
            locked={locked}
            onSubmitted={() => router.refresh()}
          />
        </div>
      ) : null}
    </div>
  );
}
