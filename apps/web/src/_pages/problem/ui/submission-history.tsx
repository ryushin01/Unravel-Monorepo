"use client";

import { useQuery } from "@tanstack/react-query";
import { type Submission, submissionSchema } from "@unravel/domain";
import { EmptyState, VerdictBadge } from "@unravel/ui";
import { z } from "zod";
import { apiClient } from "@/shared/api";
import { formatDateTime } from "@/shared/lib";
import styles from "./history.module.scss";

async function fetchSubmissions(slug: string): Promise<Submission[]> {
  const { data, response } = await apiClient.GET("/submissions", {
    params: { query: { problem: slug } },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("제출 기록을 불러오지 못했습니다.");
  return z.array(submissionSchema).parse(data);
}

/** 이 문제의 내 제출 기록. 제출하면 solve 기능이 같은 키를 무효화해 다시 불러온다. */
export function SubmissionHistory({ slug }: { slug: string }) {
  const query = useQuery({
    queryKey: ["submissions", slug],
    queryFn: () => fetchSubmissions(slug),
  });

  if (query.isPending) return <p className={styles.muted}>제출 기록을 불러오는 중…</p>;
  if (query.isError) return <p role="alert">{query.error.message}</p>;
  if (query.data.length === 0)
    return (
      <EmptyState title="아직 제출이 없습니다.">
        코드를 작성하고 ‘제출하고 채점’을 눌러 보세요.
      </EmptyState>
    );

  return (
    <table className={styles.table}>
      <caption className={styles.caption}>내 제출 기록</caption>
      <thead>
        <tr>
          <th scope="col">제출 시각</th>
          <th scope="col">판정</th>
          <th scope="col">통과</th>
          <th scope="col">실행 시간</th>
        </tr>
      </thead>
      <tbody>
        {query.data.map((s) => (
          <tr key={s.id}>
            <td>{formatDateTime(s.createdAt)}</td>
            <td>
              <VerdictBadge verdict={s.verdict} />
            </td>
            <td>
              {s.passed} / {s.total}
            </td>
            <td>{s.durationMs}ms</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
