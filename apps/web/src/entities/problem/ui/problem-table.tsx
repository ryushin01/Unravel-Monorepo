// 문제 목록을 그리는 컴포넌트입니다. "use client"가 없으므로 서버 컴포넌트입니다(브라우저로 자바스크립트가 가지 않습니다).
import type { ProblemSummary } from "@unravel/domain";
import { Badge, LevelBadge } from "@unravel/ui";
import Link from "next/link";
// ViewTransition은 React 19.3의 화면 전환 컴포넌트입니다. 같은 name을 가진 요소가 이전 화면과 다음 화면에 있으면 브라우저가 둘을 이어서 움직여 줍니다.
import { ViewTransition } from "react";
import { pad2, percent } from "@/shared/lib";
import styles from "./problem.module.scss";

// 풀이 상태를 화면 글자로 바꾸는 표입니다. as const를 붙여 값이 바뀌지 않는 글자임을 TypeScript에 알립니다.
const statusText = { solved: "해결", tried: "도전 중" } as const;

export function ProblemTable({
  problems,
  // statuses를 주지 않으면 빈 객체가 기본값입니다(로그인하지 않은 경우).
  statuses = {},
  caption = "문제 목록",
  start = 0,
}: {
  problems: ProblemSummary[];
  statuses?: Record<string, "solved" | "tried">;
  caption?: string;
  // 쪽을 나눴을 때 이 쪽 첫 문제의 순번(0부터)입니다. 번호를 21, 22…처럼 이어서 붙입니다.
  start?: number;
}) {
  return (
    // 순서가 뜻이 있는 목록이라 <ol>을 씁니다. aria-label로 목록의 이름을 알려 줍니다.
    <ol className={styles.list} aria-label={caption} start={start + 1}>
      {problems.map((problem, index) => {
        // 이 문제의 내 풀이 상태입니다. 푼 적이 없으면 undefined입니다.
        const status = statuses[problem.slug];
        return (
          // key는 React가 항목을 구별하는 이름표입니다. 바뀌지 않는 고유 값(주소 이름)을 씁니다.
          <li key={problem.slug} className={styles.item}>
            {/* 01, 02 같은 번호는 꾸밈이라 화면 읽기 프로그램에는 숨깁니다(<ol>이 이미 순서를 알려 줍니다). */}
            <span className={styles.index} aria-hidden="true">
              {pad2(start + index + 1)}
            </span>
            <div className={styles.main}>
              <Link href={`/problems/${problem.slug}`} className={styles.title}>
                {/* 문제 화면의 제목(h1)에도 같은 name을 붙여 두었습니다. 목록에서 문제를 누르면 이 제목이 상세 화면의 제목 자리로 이어지며 움직입니다. */}
                {/* 운영체제에서 "움직임 줄이기"를 켠 사람에게는 전역 스타일이 이 움직임을 끕니다. */}
                <ViewTransition name={`problem-title-${problem.slug}`}>
                  <span>{problem.title}</span>
                </ViewTransition>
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
              <span className={styles.rate}>
                {/* percent는 제출이 0건이면 "—"를 돌려줍니다(0으로 나누지 않습니다). */}
                정답률 {percent(problem.acceptedCount, problem.submissionCount)}
              </span>
              {/* 상태가 있을 때만 배지를 그립니다. 색만으로 구분하지 않도록 글자("해결", "도전 중")를 함께 씁니다. */}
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
