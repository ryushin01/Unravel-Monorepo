import type { ProblemSummary } from "@unravel/domain";
import { Badge, LevelBadge } from "@unravel/ui";
import Link from "next/link";
import styles from "./problem.module.scss";

const statusText = { solved: "해결", tried: "도전 중" } as const;

export function ProblemTable({
  problems,
  statuses = {},
  caption = "문제 목록",
}: {
  problems: ProblemSummary[];
  statuses?: Record<string, "solved" | "tried">;
  caption?: string;
}) {
  return (
    <ol className={styles.list} aria-label={caption}>
      {problems.map((problem, index) => {
        const status = statuses[problem.slug];
        const rate = problem.submissionCount
          ? Math.round((problem.acceptedCount / problem.submissionCount) * 100)
          : null;
        return (
          <li key={problem.slug} className={styles.item}>
            <span className={styles.index} aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className={styles.main}>
              <Link href={`/problems/${problem.slug}`} className={styles.title}>
                {problem.title}
              </Link>
              <p className={styles.summary}>{problem.summary}</p>
              <p className={styles.tags}>
                {problem.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </p>
            </div>
            <div className={styles.side}>
              <LevelBadge level={problem.level} />
              <span className={styles.rate}>정답률 {rate === null ? "—" : `${rate}%`}</span>
              {status ? (
                <Badge tone={status === "solved" ? "ok" : "ember"}>{statusText[status]}</Badge>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
