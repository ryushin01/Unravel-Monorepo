import { levelLabel, toLevel } from "@unravel/domain";
import { EmptyState, Panel, Stat, StatList, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./me.module.scss";

export const meMetadata: Metadata = { title: "내 학습" };

export async function MeBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const user = await getSession();
  if (!user) redirect("/login?next=/me");
  if (user.role !== "learner") redirect(user.role === "company" ? "/company" : "/problems");
  const token = await sessionToken();
  const [stats, submissions] = await Promise.all([
    api().getLearnerStats(token),
    api().listMySubmissions(token),
  ]);

  return (
    <>
      <PageHeader
        kicker="LOGBOOK"
        title={`${user.name}님의 학습`}
        lead="풀어낸 매듭과 아직 엉켜 있는 매듭을 한눈에 봅니다."
      />
      <Panel title="진행 요약" id="summary">
        <StatList label="진행 요약">
          <Stat label="해결한 문제" value={stats.solved} unit={`/ ${stats.totalProblems}`} />
          <Stat label="도전한 문제" value={stats.attempted} />
          <Stat label="제출" value={stats.submissions} />
        </StatList>
        <ul className={styles.levels}>
          {stats.byLevel.map((level) => (
            <li key={level.level}>
              <span>
                Lv.{level.level} {levelLabel[toLevel(level.level) ?? 1]}
              </span>
              <meter
                min={0}
                max={Math.max(level.total, 1)}
                value={level.solved}
                aria-label={`Lv.${level.level} 해결 비율`}
              />
              <span>
                {level.solved} / {level.total}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="최근 제출" id="recent">
        {submissions.length ? (
          <table className={styles.table}>
            <caption className={styles.srOnly}>최근 제출</caption>
            <thead>
              <tr>
                <th scope="col">문제</th>
                <th scope="col">판정</th>
                <th scope="col">통과</th>
                <th scope="col">제출 시각</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link href={`/problems/${s.problemSlug}`}>{s.problemTitle}</Link>
                    {s.attemptId ? <span className={styles.tag}> 코딩 테스트</span> : null}
                  </td>
                  <td>
                    <VerdictBadge verdict={s.verdict} />
                  </td>
                  <td>
                    {s.passed} / {s.total}
                  </td>
                  <td>{formatDateTime(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState title="아직 제출이 없습니다.">
            <Link href="/problems">첫 문제 고르기</Link>
          </EmptyState>
        )}
      </Panel>
      <DataNotice />
    </>
  );
}

export function MePage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <MeBody />
      </Suspense>
    </Container>
  );
}
