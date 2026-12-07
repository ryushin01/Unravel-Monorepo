// 이 문제의 내 제출 기록 표입니다. 브라우저에서 TanStack Query로 /api/submissions를 불러옵니다.
"use client";

import { useQuery } from "@tanstack/react-query";
import { type Submission, submissionSchema } from "@unravel/domain";
import { EmptyState, VerdictBadge } from "@unravel/ui";
import { z } from "zod";
import { apiClient } from "@/shared/api";
import { formatDateTime } from "@/shared/lib";
import styles from "./history.module.scss";

// 제출 기록을 가져오는 함수입니다.
async function fetchSubmissions(slug: string): Promise<Submission[]> {
  // apiClient는 API 명세로 타입이 정해진 fetch입니다. 주소나 값을 틀리면 타입 오류로 알려 줍니다.
  const { data, response } = await apiClient.GET("/submissions", {
    params: { query: { problem: slug } },
    cache: "no-store",
  });
  // 응답이 실패(예: 500)면 오류를 던집니다. TanStack Query가 잡아 isError로 알려 줍니다.
  if (!response.ok) throw new Error("제출 기록을 불러오지 못했습니다.");
  // 서버 응답도 "밖에서 온 값"이므로 zod 스키마로 모양을 확인한 뒤 씁니다.
  return z.array(submissionSchema).parse(data);
}

// 제출하면 풀이 화면(solve)이 같은 queryKey를 무효로 만들어, 이 표가 저절로 다시 불러옵니다.
export function SubmissionHistory({ slug }: { slug: string }) {
  const query = useQuery({
    // queryKey는 캐시의 이름표입니다. 문제마다 다른 기록이므로 slug를 넣습니다.
    queryKey: ["submissions", slug],
    queryFn: () => fetchSubmissions(slug),
  });

  // 상태마다 다른 화면을 먼저 돌려줍니다(이른 반환). 처음 불러오는 중입니다.
  if (query.isPending) return <p className={styles.muted}>제출 기록을 불러오는 중…</p>;
  // 실패했으면 이유를 바로 읽어 주도록 role="alert"로 보여 줍니다.
  if (query.isError) return <p role="alert">{query.error.message}</p>;
  // 기록이 없으면 무엇을 하면 되는지 알려 줍니다.
  if (query.data.length === 0)
    return (
      <EmptyState title="아직 제출이 없습니다.">
        코드를 작성하고 ‘제출하고 채점’을 눌러 보세요.
      </EmptyState>
    );

  return (
    // 여기까지 왔으면 기록이 한 건 이상 있습니다.
    <table className={styles.table}>
      <caption className={styles.caption}>내 제출 기록</caption>
      <thead>
        {/* 열 제목에는 scope="col"을 붙여 아래 칸과 연결합니다. */}
        <tr>
          <th scope="col">제출 시각</th>
          <th scope="col">판정</th>
          <th scope="col">통과</th>
          <th scope="col">실행 시간</th>
        </tr>
      </thead>
      <tbody>
        {query.data.map((s) => (
          // 제출 한 건이 표의 한 줄입니다.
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
