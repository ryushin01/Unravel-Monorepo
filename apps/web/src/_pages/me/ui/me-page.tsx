// 내 학습 화면(/me)입니다. 학습자가 푼 문제 수, 난이도별 진행, 최근 제출을 봅니다.
import { levelLabel, nextProblem, tagProgress, toLevel } from "@unravel/domain";
import { EmptyState, Panel, Stat, StatList, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/entities/problem/index.server";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./me.module.scss";

export const meMetadata: Metadata = { title: "내 학습" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function MeBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  const user = await getSession();
  // 로그인하지 않았으면 로그인 화면으로 보냅니다.
  if (!user) redirect("/login?next=/me");
  // 학습자가 아니면 자기 역할에 맞는 화면으로 보냅니다.
  if (user.role !== "learner") redirect(user.role === "company" ? "/company" : "/problems");
  const token = await sessionToken();
  // 통계와 제출 기록은 서로 기다릴 필요가 없으므로 동시에 요청합니다.
  // 통계·최근 제출과 함께, 다음 문제·태그별 진행을 계산할 문제 목록과 내 풀이 상태를 동시에 읽습니다.
  const [stats, submissions, problems, statuses] = await Promise.all([
    api().getLearnerStats(token),
    api().listMySubmissions(token),
    getCatalog(),
    api().problemStatuses(token),
  ]);
  // 다음에 풀 문제(도전 중인 문제 먼저)와 태그별 진행입니다. 둘 다 DB를 더 읽지 않는 계산입니다.
  const next = nextProblem(problems, statuses);
  const tags = tagProgress(problems, statuses);

  return (
    <>
      <PageHeader
        kicker="LOGBOOK"
        title={`${user.name}님의 학습`}
        lead="풀어낸 매듭과 아직 엉켜 있는 매듭을 한눈에 봅니다."
      />
      <Panel title="진행 요약" id="summary">
        {/* StatList는 숫자 요약 묶음입니다. label은 화면 읽기 프로그램에 알려 줄 묶음 이름입니다. */}
        <StatList label="진행 요약">
          <Stat label="해결한 문제" value={stats.solved} unit={`/ ${stats.totalProblems}`} />
          <Stat label="도전한 문제" value={stats.attempted} />
          <Stat label="제출" value={stats.submissions} />
        </StatList>
        {/* 난이도별 진행입니다. */}
        <ul className={styles.levels}>
          {stats.byLevel.map((level) => (
            <li key={level.level}>
              <span>
                {/* toLevel은 숫자가 1~5의 난이도인지 확인해 돌려줍니다. 아니면 1로 대신합니다. */}
                Lv.{level.level} {levelLabel[toLevel(level.level) ?? 1]}
              </span>
              {/* <meter>는 "범위 안의 값"을 보여 주는 네이티브 요소입니다(진행 막대와 달리 끝나는 일이 아닙니다). */}
              <meter
                min={0}
                // 문제가 0개인 난이도에서 max가 0이 되지 않도록 최소 1로 막습니다.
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
      <Panel title="다음 문제" id="next">
        {/* 도전했지만 아직 못 푼 문제가 있으면 그 문제를, 없으면 가장 쉬운 안 푼 문제를 권합니다. */}
        {next ? (
          <p>
            <Link href={`/problems/${next.slug}`}>{next.title}</Link>{" "}
            <span className={styles.tag}>
              Lv.{next.level} {levelLabel[next.level]}
              {statuses[next.slug] === "tried" ? " · 도전 중" : ""}
            </span>
          </p>
        ) : (
          <p>공개된 문제를 모두 풀었습니다.</p>
        )}
      </Panel>
      <Panel title="태그별 진행" id="tags">
        {/* 난이도별 진행과 같은 모양(이름 · 막대 · 푼 수)으로, 문제가 많은 태그부터 보여 줍니다. */}
        <ul className={styles.levels}>
          {tags.map((tag) => (
            <li key={tag.tag}>
              <span>{tag.tag}</span>
              <meter
                min={0}
                max={tag.total}
                value={tag.solved}
                aria-label={`${tag.tag} 해결 비율`}
              />
              <span>
                {tag.solved} / {tag.total}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="최근 제출" id="recent">
        {/* 제출이 있으면 표를, 없으면 첫 문제로 가는 안내를 보여 줍니다. */}
        {submissions.length ? (
          <table className={styles.table}>
            {/* caption은 표의 이름입니다. 위에 같은 제목이 보이므로 눈에는 숨기고 화면 읽기 프로그램에만 읽어 줍니다. */}
            <caption className="visuallyHidden">최근 제출</caption>
            <thead>
              <tr>
                {/* scope="col"은 "이 칸은 아래 열의 제목"이라는 뜻입니다. */}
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
                    {/* 코딩 테스트 중에 낸 제출에는 표시를 붙입니다. */}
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
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function MePage() {
  return (
    <Container>
      {/* 본문이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <MeBody />
      </Suspense>
    </Container>
  );
}
