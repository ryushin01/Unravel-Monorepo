"use client";

import { buttonClass, HorizonScene, LogoMark } from "@unravel/ui";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import styles from "./landing.module.scss";

export type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  complexity: string;
};

/** 장(章) 6개: Event Horizon의 9장 구성을 문제 하나를 풀어 가는 순서로 옮겼다. */
export const chapters: Chapter[] = [
  {
    id: "threshold",
    title: "UNRAVEL",
    subtitle: "엉킨 실타래를 한 가닥씩",
    body: "알고리즘 문제를 브라우저에서 바로 풀고, 막히는 곳에서 단계별 해설을 한 장씩 펼칩니다.",
    complexity: "O(?)",
  },
  {
    id: "tangle",
    title: "THE TANGLE",
    subtitle: "문제 읽기",
    body: "처음 만난 문제는 언제나 엉켜 있습니다. 입력과 출력, 제한을 한 줄씩 떼어 놓으면 매듭의 모양이 보입니다.",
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
    id: "approach",
    title: "THE APPROACH",
    subtitle: "풀이 고르기",
    body: "스택, 투 포인터, 너비 우선 탐색, 이분 탐색. 매듭마다 맞는 도구가 있고, 해설은 왜 그 도구인지부터 말합니다.",
    complexity: "O(n log n)",
  },
  {
    id: "event-horizon",
    title: "EVENT HORIZON",
    subtitle: "복잡도와 시간 제한",
    body: "넘으면 돌아올 수 없는 선. 10만 개 입력 앞에서 O(n²)은 지평선을 넘습니다. 채점기는 사례마다 2초를 넘기면 멈춥니다.",
    complexity: "O(log n)",
  },
  {
    id: "unraveled",
    title: "UNRAVELED",
    subtitle: "풀어낸 뒤",
    body: "격리된 브라우저 채점기가 바로 결과를 보여 줍니다. 기업은 같은 문제로 코딩 테스트를 열고, 지원자의 코드를 다시 채점해 확인합니다.",
    complexity: "O(1)",
  },
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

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
    window.addEventListener("scroll", onScroll, { passive: true });
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  const current = chapters[active] ?? chapters[0];

  return (
    <div className={styles.journey} data-ready={ready ? "true" : undefined}>
      <div className={styles.stage} aria-hidden="true">
        <HorizonScene positionRef={position} />
      </div>

      {chapters.map((chapter, index) => (
        <section
          key={chapter.id}
          id={`chapter-${chapter.id}`}
          className={styles.chapter}
          data-active={index === active ? "true" : undefined}
          aria-labelledby={`chapter-${chapter.id}-title`}
        >
          {index === 0 ? <LogoMark size={44} /> : null}
          <p className={styles.kicker}>
            CHAPTER {pad(index)} <span aria-hidden="true">—</span> {chapter.subtitle}
          </p>
          {index === 0 ? (
            <h1 id={`chapter-${chapter.id}-title`} className={styles.hero}>
              <span aria-hidden="true">{chapter.title}</span>
              <span className={styles.srOnly}>Unravel: {chapter.subtitle}</span>
            </h1>
          ) : (
            <h2 id={`chapter-${chapter.id}-title`} className={styles.title} lang="en">
              {chapter.title}
            </h2>
          )}
          <p className={styles.body}>{chapter.body}</p>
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
        <p className={styles.chapterName} aria-hidden="true">
          {current?.title}
        </p>
      </nav>

      <dl className={styles.hud} aria-label="여정 계기판">
        <div>
          <dt>단계</dt>
          <dd>
            {pad(active + 1)} / {pad(chapters.length)}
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
            {pad(Math.floor(elapsed / 60))}:{pad(elapsed % 60)}
          </dd>
        </div>
        <div>
          <dt>복잡도</dt>
          <dd>{current?.complexity}</dd>
        </div>
      </dl>

      <a
        href={`#chapter-${chapters[1]?.id}`}
        className={styles.scrollHint}
        data-hidden={active > 0 ? "true" : undefined}
      >
        <span className={styles.mouse} aria-hidden="true" />
        <span className={styles.srOnly}>아래로 이어서 보기</span>
      </a>
    </div>
  );
}
