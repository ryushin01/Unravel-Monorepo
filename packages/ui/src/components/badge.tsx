// 작은 이름표(배지) 컴포넌트입니다: 일반 배지, 난이도 배지, 판정 배지.
import { LEVELS, type Level, levelLabel, type Verdict, verdictLabel } from "@unravel/domain";
import type { ReactNode } from "react";
import { match } from "ts-pattern";
import styles from "./badge.module.scss";

// tone은 색의 뜻입니다(중립·강조·성공·경고·위험). styles[tone]으로 같은 이름의 CSS 클래스를 고릅니다.
export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

// 난이도 배지입니다. 색만으로 구분하지 않도록 글자("Lv.3 중급")와 점 개수를 함께 보여 줍니다.
export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={styles.level}>
      {/* 점은 꾸밈이라 화면 읽기 프로그램에는 숨깁니다(옆의 글자가 같은 정보를 전합니다). */}
      <span aria-hidden="true" className={styles.dots}>
        {LEVELS.map((n) => (
          // 난이도만큼 점을 켭니다.
          <span key={n} className={n <= level ? styles.dotOn : styles.dot} />
        ))}
      </span>
      Lv.{level} {levelLabel[level]}
    </span>
  );
}

// 배지가 가질 수 있는 색의 뜻입니다.
type BadgeTone = "neutral" | "ember" | "ok" | "warn" | "danger";

// 판정을 색의 뜻으로 바꿉니다. 판정 종류가 늘면 exhaustive()가 빠진 경우를 타입 오류로 알려 줍니다.
export function verdictTone(verdict: Verdict): "ok" | "danger" | "warn" {
  return match<Verdict, "ok" | "danger" | "warn">(verdict)
    .with("accepted", () => "ok")
    .with("wrong", () => "danger")
    .with("error", "timeout", () => "warn")
    .exhaustive();
}

// 판정 배지입니다. 색과 함께 글자("정답", "오답")를 보여 줍니다.
export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <Badge tone={verdictTone(verdict)}>{verdictLabel(verdict)}</Badge>;
}
