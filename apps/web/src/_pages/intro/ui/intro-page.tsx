// 첫 화면 앞에 보여 주는 연출 화면(/intro)입니다. 지구 배경 위에 제목과 START 버튼이 있습니다.
import type { Metadata } from "next";
// 손글씨 느낌의 글꼴을 저장소 안 패키지에서 불러옵니다. 외부 글꼴 서버에 요청하지 않아 오프라인에서도 보입니다.
import "@fontsource/nanum-pen-script/korean-400.css";
import Link from "next/link";
import styles from "./intro.module.scss";
import { IntroScene } from "./intro-scene";

// 연출 화면이라 검색 결과에는 내놓지 않습니다(noindex). 검색용 대표 주소는 첫 화면(/)이라고 알려 줍니다.
export const introMetadata: Metadata = {
  title: "시작 화면",
  alternates: { canonical: "/" },
  robots: { index: false, follow: true },
};

// START 글자를 한 글자씩 따로 움직이므로 글자마다 key가 필요합니다. T가 두 번 나와서 자리 이름(t1, t2)을 붙였습니다.
const START_LETTERS = [
  { key: "s", letter: "S" },
  { key: "t1", letter: "T" },
  { key: "a", letter: "A" },
  { key: "r", letter: "R" },
  { key: "t2", letter: "T" },
];
// 로고 옆 점 9개의 key입니다.
const GRID_DOTS = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];

export function IntroPage() {
  return (
    // data-intro 속성은 전역 스타일이 "지금 인트로 화면"임을 알아보고 머리말·꼬리말을 숨기는 표시입니다.
    <div className={styles.intro} data-intro="">
      {/* 배경 캔버스입니다(별, 지구, 지진 점). 클라이언트 컴포넌트입니다. */}
      <IntroScene className={styles.scene} />
      {/* 꾸밈 로고는 aria-hidden으로 화면 읽기 프로그램에서 숨깁니다. */}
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
      {/* 이 영역의 글자는 영어이므로 lang="en"을 붙여 영어 발음으로 읽게 합니다. */}
      <div className={styles.hero} lang="en">
        <h1 className={styles.heading}>
          <span className={styles.title}>The tangle&apos;s</span>
          <span className={styles.subtitle}>
            Unravel
            {/* LV.1, LV.5 표시는 꾸밈이라 숨깁니다. 클래스 둘을 함께 줄 때는 템플릿 문자열로 이어 붙입니다. */}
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
      {/* 링크의 이름을 aria-label로 정합니다. 안의 글자 조각들은 꾸밈이라 숨깁니다. */}
      <Link href="/" className={styles.start} aria-label="START, 메인 화면으로 이동">
        <span className={styles.startLabel} aria-hidden="true">
          {/* 글자마다 <span>으로 나눠 CSS가 하나씩 움직이게 합니다. */}
          {START_LETTERS.map(({ key, letter }) => (
            <span key={key}>{letter}</span>
          ))}
        </span>
        <span className={styles.dot} aria-hidden="true" />
      </Link>
      {/* 아래 가운데의 꾸밈 막대입니다. */}
      <span className={styles.bars} aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  );
}
