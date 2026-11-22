import { Panel, Stat, StatList, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./dashboard.module.scss";

export const dashboardMetadata: Metadata = { title: "대시보드" };

async function Body() {
  const user = await requireAdmin();
  const token = await sessionToken();
  const [stats, recent] = await Promise.all([
    api().adminStats(token),
    api().adminListSubmissions(token),
  ]);
  const max = Math.max(1, ...stats.recentDays.map((d) => d.submissions));

  return (
    <>
      <PageHeader
        kicker="OPERATIONS · DASHBOARD"
        title="대시보드"
        lead={`${user.name}님, 오늘의 매듭 상황입니다.`}
      />
      <Panel title="한눈에" id="overview">
        <StatList label="운영 현황">
          <Stat label="사용자" value={stats.users} />
          <Stat label="학습자" value={stats.learners} />
          <Stat label="기업 담당자" value={stats.companies} />
          <Stat label="문제(공개)" value={`${stats.problems} (${stats.published})`} />
          <Stat label="제출" value={stats.submissions} />
          <Stat label="정답률" value={stats.acceptedRate} unit="%" />
          <Stat label="코딩 테스트" value={stats.assessments} />
        </StatList>
      </Panel>
      <Panel title="최근 14일 제출" id="trend">
        <figure className={styles.chart}>
          <div className={styles.bars} aria-hidden="true">
            {stats.recentDays.map((day) => (
              <div key={day.date} className={styles.barCol}>
                <span
                  className={styles.bar}
                  style={{ height: `${(day.submissions / max) * 100}%` }}
                >
                  <span
                    className={styles.barAccepted}
                    style={{
                      height: `${day.submissions ? (day.accepted / day.submissions) * 100 : 0}%`,
                    }}
                  />
                </span>
                <span className={styles.barLabel}>{day.date.slice(8)}</span>
              </div>
            ))}
          </div>
          <figcaption className={styles.legend}>
            <span className={styles.keyAll} aria-hidden="true" /> 제출{" "}
            <span className={styles.keyOk} aria-hidden="true" /> 정답
          </figcaption>
          <table className={styles.srOnly}>
            <caption>날짜별 제출과 정답 수</caption>
            <thead>
              <tr>
                <th scope="col">날짜</th>
                <th scope="col">제출</th>
                <th scope="col">정답</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentDays.map((day) => (
                <tr key={day.date}>
                  <th scope="row">{day.date}</th>
                  <td>{day.submissions}</td>
                  <td>{day.accepted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      </Panel>
      <Panel title="최근 제출" id="recent" actions={<Link href="/submissions">모두 보기</Link>}>
        <ul className={styles.recent}>
          {recent.slice(0, 6).map((s) => (
            <li key={s.id}>
              <VerdictBadge verdict={s.verdict} /> {s.userName} · {s.problemTitle} · {s.passed}/
              {s.total}
              <span className={styles.muted}> {formatDateTime(s.createdAt)}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <DataNotice />
    </>
  );
}

export function DashboardPage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <Body />
      </Suspense>
    </Container>
  );
}
