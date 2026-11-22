import { type Level, levelLabel, type Verdict, verdictLabel } from "@unravel/domain";
import type { ReactNode } from "react";
import styles from "./badge.module.scss";

export function Badge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "ember" | "ok" | "warn" | "danger";
  children: ReactNode;
}) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

/** 난이도: 글자와 점 개수로 함께 나타낸다(색만으로 구분하지 않음). */
export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={styles.level}>
      <span aria-hidden="true" className={styles.dots}>
        {[1, 2, 3].map((n) => (
          <span key={n} className={n <= level ? styles.dotOn : styles.dot} />
        ))}
      </span>
      Lv.{level} {levelLabel[level]}
    </span>
  );
}

const verdictTone: Record<Verdict, "ok" | "danger" | "warn"> = {
  accepted: "ok",
  wrong: "danger",
  error: "warn",
  timeout: "warn",
};

export function VerdictBadge({ verdict }: { verdict: Verdict }) {
  return <Badge tone={verdictTone[verdict]}>{verdictLabel[verdict]}</Badge>;
}
