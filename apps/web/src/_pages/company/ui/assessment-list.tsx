import type { AssessmentSummary } from "@unravel/domain";
import { Badge } from "@unravel/ui";
import Link from "next/link";
import styles from "./assessment.module.scss";

export function AssessmentList({ items }: { items: AssessmentSummary[] }) {
  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id} className={styles.card}>
          <Link href={`/company/${item.id}`} className={styles.title}>
            {item.title}
          </Link>
          <p className={styles.meta}>
            <Badge tone={item.status === "open" ? "ok" : "neutral"}>
              {item.status === "open" ? "진행 중" : "마감"}
            </Badge>
            <span>초대 코드 {item.inviteCode}</span>
            <span>문제 {item.problemCount}개</span>
            <span>{item.durationMinutes}분</span>
            <span>응시 {item.attemptCount}명</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
