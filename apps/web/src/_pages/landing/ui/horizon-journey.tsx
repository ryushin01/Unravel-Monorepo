"use client";

import { buttonClass, HorizonScene } from "@unravel/ui";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { pad2 } from "@/shared/lib";
import styles from "./landing.module.scss";

export type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  complexity: string;
};

/** 장(章) 9개: Event Horizon의 9장 구성을 문제 하나를 풀어 가는 순서로 옮겼다. */
export const chapters: Chapter[] = [
  {
    id: "threshold",
    title: "UNRAVEL",
    subtitle: "엉킨 실타래를 한 가닥씩",
    body: "알고리즘 문제를 브라우저에서 바로 풀고, 막히는 곳에서 단계별 해설을 한 장씩 펼칩니다.",
    complexity: "O(?)",
  },
  {
    id: "pull",
    title: "THE PULL",
    subtitle: "문제 읽기",
    body: "처음 만난 문제는 언제나 끌어당기는 힘이 있습니다. 입력과 출력, 제한을 한 줄씩 떼어 놓으면 매듭의 모양이 보입니다.",
    complexity: "O(n²)",
  },
  {
    id: "warp",
    title: "THE WARP",
    subtitle: "제한으로 모양 잡기",
    body: "입력이 커질수록 같은 코드도 다르게 휘어집니다. 제한 숫자는 어떤 풀이가 살아남는지 알려 주는 첫 단서입니다.",
    complexity: "O(n²)",
  },
  {
    id: "photon-ring",
    title: "THE PHOTON RING",
    subtitle: "작은 예로 따라가기",
    body: "빛이 고리를 돌듯, 작은 예 하나를 손으로 끝까지 따라가면 숨어 있던 규칙이 드러납니다.",
    complexity: "O(n)",
  },
  {
    id: "fall",
    title: "THE FALL",
    subtitle: "풀이 고르기",
    body: "스택, 투 포인터, 너비 우선 탐색, 이분 탐색. 매듭마다 맞는 도구가 있고, 해설은 왜 그 도구인지부터 말합니다.",
    complexity: "O(n log n)",
  },
  {
    id: "tangle",
    title: "THE TANGLE",
    subtitle: "막혔을 때 한 단계씩",
    body: "막힌 곳에서만 해설을 펼치세요. 한 단계를 보고 다시 스스로 이어 가면 정답까지 흐름이 끊기지 않습니다.",
    complexity: "O(n log n)",
  },
  {
    id: "time-dilation",
    title: "TIME DILATION",
    subtitle: "복잡도와 시간 제한",
    body: "10만 개 입력 앞에서 O(n²)은 시간이 늘어지듯 끝나지 않습니다. 채점기는 사례마다 2초를 넘기면 멈춥니다.",
    complexity: "O(log n)",
  },
  {
    id: "singularity",
    title: "SINGULARITY",
    subtitle: "한 점으로 모이는 결과",
    body: "격리된 브라우저 채점기가 사례별 통과 여부를 한 점으로 모아 보여 줍니다. 기업은 같은 문제로 코딩 테스트를 열 수 있습니다.",
    complexity: "O(1)",
  },
  {
    id: "what-remains",
    title: "WHAT REMAINS",
    subtitle: "풀어낸 뒤",
    body: "엉켰던 매듭이 풀리면 남는 것은 풀이의 모양입니다. 지금 바로 한 문제를 풀어 보거나, 코딩 테스트를 열어 보세요.",
    complexity: "O(1)",
  },
];

export function HorizonJourney({
  problemCount,
  acceptedRate,
  finale,
}: {
  problemCount: number;
  acceptedRate: number | null;
  finale: ReactNode;
}) {
  const position = useRef(0);
  const [active, setActive] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const value = window.scrollY / Math.max(window.innerHeight, 1);
        position.current = value;
        setActive(Math.min(chapters.length - 1, Math.max(0, Math.round(value))));
      });
    };
    onScroll();
    // signal을 넘기면 정리할 때 abort() 한 번으로 리스너가 떨어진다.
    const listeners = new AbortController();
    window.addEventListener("scroll", onScroll, { passive: true, signal: listeners.signal });
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  const current = chapters[active] ?? chapters[0];

  const progress = chapters.length > 1 ? Math.min(1, active / (chapters.length - 1)) : 0;

  return (
    <div className={styles.journey} data-ready={ready ? "true" : undefined}>
      <div className={styles.stage} aria-hidden="true">
        <HorizonScene positionRef={position} />
      </div>
      <div className={styles.grain} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerTl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerTr}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBr}`} aria-hidden="true" />

      {chapters.map((chapter, index) => (
        <section
          key={chapter.id}
          id={`chapter-${chapter.id}`}
          className={styles.chapter}
          data-active={index === active ? "true" : undefined}
          aria-labelledby={`chapter-${chapter.id}-title`}
        >
          {index === 0 ? (
            <h1
              id={`chapter-${chapter.id}-title`}
              className={`${styles.title} ${styles.hero}`}
              lang="en"
            >
              <span aria-hidden="true">{chapter.title}</span>
              <span className={styles.srOnly}>Unravel: {chapter.subtitle}</span>
            </h1>
          ) : (
            <h2 id={`chapter-${chapter.id}-title`} className={styles.title} lang="en">
              {chapter.title}
            </h2>
          )}
          <p className={styles.body}>
            <span className={styles.srOnly}>
              {pad2(index)}장 {chapter.subtitle}.{" "}
            </span>
            {chapter.body}
          </p>
          {index === 0 ? (
            <div className={styles.cta}>
              <a
                href={`#chapter-${chapters[1]?.id}`}
                className={buttonClass({ variant: "primary" })}
              >
                여정 시작하기
              </a>
              <Link href="/problems" className={buttonClass()}>
                문제 둘러보기
              </Link>
            </div>
          ) : null}
          {index === chapters.length - 1 ? <div className={styles.finale}>{finale}</div> : null}
        </section>
      ))}

      <nav className={styles.chapterNav} aria-label="장 이동">
        <p className={styles.chapterName} aria-hidden="true">
          {current?.title}
        </p>
        <ol>
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <a
                href={`#chapter-${chapter.id}`}
                aria-current={index === active ? "step" : undefined}
              >
                <span className={styles.srOnly}>
                  {index}장 {chapter.subtitle}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <dl className={styles.hud} aria-label="여정 계기판">
        <div>
          <dt>단계</dt>
          <dd>
            {pad2(active + 1)} / {pad2(chapters.length)}
          </dd>
        </div>
        <div>
          <dt>문제</dt>
          <dd className={styles.hudEmber}>{problemCount} 매듭</dd>
        </div>
        <div>
          <dt>정답률</dt>
          <dd>{acceptedRate === null ? "—" : `${acceptedRate}%`}</dd>
        </div>
        <div>
          <dt>경과</dt>
          <dd>
            {pad2(Math.floor(elapsed / 60))}:{pad2(elapsed % 60)}
          </dd>
        </div>
        <div>
          <dt>복잡도</dt>
          <dd>{current?.complexity}</dd>
        </div>
      </dl>

      <div className={styles.progress} aria-hidden="true">
        <span className={styles.progressFill} style={{ transform: `scaleX(${progress})` }} />
        {chapters.slice(1, -1).map((chapter, index) => (
          <span
            key={chapter.id}
            className={styles.progressTick}
            style={{ left: `${((index + 1) / (chapters.length - 1)) * 100}%` }}
          />
        ))}
      </div>

      <a
        href={`#chapter-${chapters[1]?.id}`}
        className={styles.scrollHint}
        data-hidden={active > 0 ? "true" : undefined}
      >
        <span className={styles.mouse} aria-hidden="true" />
        <span className={styles.hintText} aria-hidden="true">
          스크롤하여 시작
        </span>
        <span className={styles.srOnly}>아래로 이어서 보기</span>
      </a>
    </div>
  );
}
