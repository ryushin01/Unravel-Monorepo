import type { Metadata } from "next";
import "@fontsource/nanum-pen-script/korean-400.css";
import Link from "next/link";
import styles from "./intro.module.scss";
import { IntroScene } from "./intro-scene";

// 첫 화면 앞의 연출 화면이라 검색에는 내놓지 않는다(검색용 첫 화면은 `/`).
export const introMetadata: Metadata = {
  title: "시작 화면",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

// 글자마다 따로 움직이므로 글자별로 키를 준다(T가 둘이라 자리 이름을 붙임).
const START_LETTERS = [
  { key: "s", letter: "S" },
  { key: "t1", letter: "T" },
  { key: "a", letter: "A" },
  { key: "r", letter: "R" },
  { key: "t2", letter: "T" },
];
const GRID_DOTS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

export function IntroPage() {
  return (
    <div className={styles.intro} data-intro="">
      <IntroScene className={styles.scene} />
      <div className={styles.mark} aria-hidden="true">
        <span className={styles.grid}>
          {GRID_DOTS.map((key) => (
            <i key={key} />
          ))}
        </span>
        <span className={styles.logo}>
          UNRAVEL
          <br />
          CODING
        </span>
      </div>
      <div className={styles.hero} lang="en">
        <h1 className={styles.heading}>
          <span className={styles.title}>The tangle&apos;s</span>
          <span className={styles.subtitle}>
            Unravel
            <span className={`${styles.year} ${styles.yearLeft}`} aria-hidden="true">
              LV.1
            </span>
            <span className={`${styles.year} ${styles.yearRight}`} aria-hidden="true">
              LV.5
            </span>
          </span>
        </h1>
        <p className={styles.tagline}>Experience every algorithm, one step at a time</p>
      </div>
      <Link href="/" className={styles.start} aria-label="START, 메인 화면으로 이동">
        <span className={styles.startLabel} aria-hidden="true">
          {START_LETTERS.map(({ key, letter }) => (
            <span key={key}>{letter}</span>
          ))}
        </span>
        <span className={styles.dot} aria-hidden="true" />
      </Link>
      <span className={styles.bars} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
