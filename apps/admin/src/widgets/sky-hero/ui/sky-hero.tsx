// 밝은 하늘 장면입니다: CSS 그러데이션으로 만든 하늘·햇빛·구름, 직접 그린 새 떼, 가운데 유리 같은 로고, 아래의 제목과 문장.
// 레퍼런스(Flyshare)의 WebGL 하늘과 유리 로고를 SVG·CSS로 옮겼습니다(이미지·코드를 가져오지 않았습니다).
import { cx, LOGO_PATH, LOGO_VIEWBOX } from "@unravel/ui";
import type { ReactNode } from "react";
import { splitWords } from "@/shared/lib";
import styles from "./sky-hero.module.scss";

// 새 떼의 자리입니다. 작은 'v' 획을 흩어 놓습니다. 값은 [가로, 세로, 크기]입니다.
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

// 문장을 낱말로 나눠 차례로 떠오르게 합니다. 화면 읽기 프로그램에는 문장 그대로 읽힙니다.
function Words({ text }: { text: string }) {
  return (
    <>
      {splitWords(text).map(({ word, at, order }) => (
        // key는 낱말의 문장 안 시작 위치입니다(같은 낱말이 되풀이돼도 겹치지 않습니다). 순번만큼 등장을 늦춥니다.
        <span key={at} className={styles.word} style={{ animationDelay: `${order * 45}ms` }}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

// tall을 주면 화면 높이만큼 크게 그립니다(로그인 화면). children은 아래에 덧붙일 내용입니다.
export function SkyHero({
  title,
  line,
  sub,
  tall = false,
  children,
}: {
  // 화면 제목(h1)입니다.
  title: string;
  line: string;
  sub?: string;
  tall?: boolean;
  children?: ReactNode;
}) {
  return (
    // cx는 조건에 맞는 클래스만 이어 붙입니다. tall이 false면 styles.tall은 빠집니다.
    <section className={cx(styles.hero, tall && styles.tall)} aria-labelledby="hero-title">
      {/* 하늘 그림 전체는 꾸밈이라 화면 읽기 프로그램에서 숨깁니다. */}
      <div className={styles.sky} aria-hidden="true">
        <span className={styles.sun} />
        <span className={`${styles.cloud} ${styles.c1}`} />
        <span className={`${styles.cloud} ${styles.c2}`} />
        <span className={`${styles.cloud} ${styles.c3}`} />
        <span className={`${styles.cloud} ${styles.c4}`} />
        <svg className={styles.birds} viewBox="0 0 112 52" aria-hidden="true" focusable="false">
          {/* 새마다 작은 곡선 두 개로 'v' 모양을 그립니다. q는 2차 베지어 곡선입니다. */}
          {birds.map(([x, y, s]) => (
            <path
              key={`${x}-${y}`}
              className={styles.bird}
              d={`M${x} ${y}q${2 * s} ${-1.6 * s} ${4 * s} 0q${2 * s} ${-1.6 * s} ${4 * s} 0`}
              // 가로 위치에 따라 날갯짓 시작을 조금씩 어긋나게 합니다.
              style={{ animationDelay: `${(x % 7) * 120}ms` }}
            />
          ))}
        </svg>
        <svg className={styles.glass} viewBox={LOGO_VIEWBOX} aria-hidden="true" focusable="false">
          {/* <defs>에는 다시 쓸 그러데이션을 정의합니다. 아래 path가 url(#id)로 가져다 씁니다. */}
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
          {/* 같은 로고 모양을 세 번 겹쳐 유리 느낌을 냅니다: 반투명한 몸통, 두꺼운 테두리, 얇은 흰 빛줄. */}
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
        {/* 화면의 제목입니다. section의 aria-labelledby가 이 id를 가리킵니다. */}
        <h1 id="hero-title" className={styles.title}>
          {title}
        </h1>
        <p className={styles.line}>
          <Words text={line} />
        </p>
        {/* 둘째 줄 문장은 있을 때만 그립니다. */}
        {sub ? (
          <p className={styles.sub}>
            <Words text={sub} />
          </p>
        ) : null}
      </div>
      {/* 로그인 카드처럼 아래에 덧붙일 내용이 있을 때만 그립니다. */}
      {children ? <div className={styles.extra}>{children}</div> : null}
    </section>
  );
}
