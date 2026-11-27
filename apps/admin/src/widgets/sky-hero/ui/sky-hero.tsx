import { LOGO_PATH, LOGO_VIEWBOX } from "@unravel/ui";
import type { ReactNode } from "react";
import styles from "./sky-hero.module.scss";

// 새 떼: 작은 'v' 획을 흩어 놓는다(직접 그린 그림). [x, y, 크기]
const birds: [number, number, number][] = [
  [8, 22, 1],
  [22, 8, 0.8],
  [30, 30, 1.1],
  [44, 16, 0.9],
  [52, 34, 0.7],
  [60, 6, 1],
  [70, 24, 0.8],
  [78, 40, 1],
  [88, 14, 0.7],
  [96, 30, 0.9],
  [36, 46, 0.8],
  [64, 48, 0.7],
  [104, 44, 0.8],
  [16, 40, 0.7],
  [84, 2, 0.6],
];

/** 문장을 낱말로 나눠 차례로 떠오르게 한다(레퍼런스 hero__w). 화면 읽기 프로그램에는 문장 그대로 읽힌다. */
function Words({ text }: { text: string }) {
  // 낱말마다 문장 안 시작 위치를 키로 쓴다(같은 낱말이 되풀이돼도 겹치지 않음).
  let offset = 0;
  const words = text.split(" ").map((word, order) => {
    const item = { word, at: offset, order };
    offset += word.length + 1;
    return item;
  });
  return (
    <>
      {words.map(({ word, at, order }) => (
        <span key={at} className={styles.word} style={{ animationDelay: `${order * 45}ms` }}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/**
 * 밝은 하늘 장면: CSS 그러데이션으로 만든 하늘·햇빛·구름, 직접 그린 새 떼, 가운데 유리 같은 로고.
 * 레퍼런스(Flyshare)의 WebGL 하늘과 유리 로고를 SVG·CSS로 옮겼다(이미지·코드 복사 없음).
 * 아래에 두 줄 문장(검정·회색)을 둔다.
 */
export function SkyHero({
  title,
  line,
  sub,
  tall = false,
  children,
}: {
  /** 화면 제목(h1) */
  title: string;
  line: string;
  sub?: string;
  tall?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={`${styles.hero} ${tall ? styles.tall : ""}`} aria-labelledby="hero-title">
      <div className={styles.sky} aria-hidden="true">
        <span className={styles.sun} />
        <span className={`${styles.cloud} ${styles.c1}`} />
        <span className={`${styles.cloud} ${styles.c2}`} />
        <span className={`${styles.cloud} ${styles.c3}`} />
        <span className={`${styles.cloud} ${styles.c4}`} />
        <svg className={styles.birds} viewBox="0 0 112 52" aria-hidden="true" focusable="false">
          {birds.map(([x, y, s]) => (
            <path
              key={`${x}-${y}`}
              className={styles.bird}
              d={`M${x} ${y}q${2 * s} ${-1.6 * s} ${4 * s} 0q${2 * s} ${-1.6 * s} ${4 * s} 0`}
              style={{ animationDelay: `${(x % 7) * 120}ms` }}
            />
          ))}
        </svg>
        <svg className={styles.glass} viewBox={LOGO_VIEWBOX} aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="sky-glass-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
              <stop offset="0.5" stopColor="#dcebfb" stopOpacity="0.22" />
              <stop offset="1" stopColor="#9cc0ea" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="sky-glass-edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.6" stopColor="#c9dcf2" />
              <stop offset="1" stopColor="#8fb2dc" />
            </linearGradient>
          </defs>
          <path d={LOGO_PATH} className={styles.glassBody} fill="url(#sky-glass-fill)" />
          <path
            d={LOGO_PATH}
            fill="none"
            stroke="url(#sky-glass-edge)"
            strokeWidth="22"
            strokeLinejoin="round"
          />
          <path
            d={LOGO_PATH}
            fill="none"
            stroke="#fff"
            strokeWidth="5"
            strokeLinejoin="round"
            className={styles.glassShine}
          />
        </svg>
      </div>
      <div className={styles.copy}>
        <h1 id="hero-title" className={styles.title}>
          {title}
        </h1>
        <p className={styles.line}>
          <Words text={line} />
        </p>
        {sub ? (
          <p className={styles.sub}>
            <Words text={sub} />
          </p>
        ) : null}
      </div>
      {children ? <div className={styles.extra}>{children}</div> : null}
    </section>
  );
}
