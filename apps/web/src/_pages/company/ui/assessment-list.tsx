// 기업 콘솔의 코딩 테스트 목록입니다. 이 화면에서만 쓰여서 화면 슬라이스 안(ui)에 두었습니다.
import type { AssessmentSummary } from "@unravel/domain";
import { Badge } from "@unravel/ui";
import Link from "next/link";
import styles from "./assessment.module.scss";

export function AssessmentList({ items }: { items: AssessmentSummary[] }) {
  return (
    // 순서에 뜻이 없는 목록이라 <ul>을 씁니다.
    <ul className={styles.list}>
      {items.map((item) => (
        // key에는 바뀌지 않는 고유 값(id)을 씁니다.
        <li key={item.id} className={styles.card}>
          {/* 제목을 누르면 결과 화면으로 갑니다. */}
          <Link href={`/company/${item.id}`} className={styles.title}>
            {item.title}
          </Link>
          <p className={styles.meta}>
            {/* 색만으로 구분하지 않도록 상태를 글자로도 보여 줍니다. */}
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
