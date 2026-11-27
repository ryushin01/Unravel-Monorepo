import { LEVELS, type Level, levelLabel, type Verdict, verdictLabel } from "@unravel/domain";
import type { ReactNode } from "react";
import { match } from "ts-pattern";
import styles from "./badge.module.scss";

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

/** 난이도: 글자와 점 개수로 함께 나타낸다(색만으로 구분하지 않음). */
export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={styles.level}>
      <span aria-hidden="true" className={styles.dots}>
        {LEVELS.map((n) => (
          <span key={n} className={n <= level ? styles.dotOn : styles.dot} />
        ))}
      </span>
      Lv.{level} {levelLabel[level]}
    </span>
  );
}

type BadgeTone = "neutral" | "ember" | "ok" | "warn" | "danger";

/** 판정별 색. 판정 종류가 늘면 exhaustive()가 빠진 경우를 타입 오류로 알려 준다. */
export function verdictTone(verdict: Verdict): "ok" | "danger" | "warn" {
  return match<Verdict, "ok" | "danger" | "warn">(verdict)
    .with("accepted", () => "ok")
    .with("wrong", () => "danger")
    .with("error", "timeout", () => "warn")
    .exhaustive();
}

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <Badge tone={verdictTone(verdict)}>{verdictLabel(verdict)}</Badge>;
}
