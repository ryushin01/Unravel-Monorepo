import { VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Card, Container, Loading, Section, Statement } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { SkyHero } from "@/widgets/sky-hero";
import styles from "./dashboard.module.scss";

export const dashboardMetadata: Metadata = { title: "대시보드" };

export async function DashboardBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const user = await requireAdmin();
  const token = await sessionToken();
  const [stats, recent] = await Promise.all([
    api().adminStats(token),
    api().adminListSubmissions(token),
  ]);
  const max = Math.max(1, ...stats.recentDays.map((d) => d.submissions));
  const overview = [
    { label: "사용자", value: stats.users, note: "전체 계정" },
    { label: "학습자", value: stats.learners, note: "문제를 푸는 계정" },
    { label: "기업 담당자", value: stats.companies, note: "코딩 테스트를 여는 계정" },
    { label: "문제(공개)", value: `${stats.problems} (${stats.published})`, note: "작성 중 포함" },
    { label: "제출", value: stats.submissions, note: "브라우저 채점 기록" },
    { label: "정답률", value: `${stats.acceptedRate}%`, note: "전체 제출 기준" },
    { label: "코딩 테스트", value: stats.assessments, note: "기업이 연 시험" },
  ];

  return (
    <>
      <SkyHero
        title="대시보드"
        line={`${user.name}님, 오늘의 매듭 상황입니다.`}
        sub="아래로 내려 운영 현황과 최근 제출을 살펴보세요."
      />
      <Container>
        <Statement
          text={`제출 ${stats.submissions}건, 정답률 ${stats.acceptedRate}%. 엉킨 문제를 한 가닥씩 풀어 가고 있습니다.`}
          by="2026 · Unravel Operations"
        />
        <Section id="overview" title="운영 현황">
          <dl className={styles.stats}>
            {overview.map((item) => (
              <Card key={item.label} className={styles.stat}>
                <dt className={styles.statLabel}>{item.label}</dt>
                <dd className={styles.statValue}>{item.value}</dd>
                <dd className={styles.statNote}>{item.note}</dd>
              </Card>
            ))}
          </dl>
        </Section>
        <Section id="trend" title="최근 14일 제출">
          <Card>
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
          </Card>
        </Section>
        <Section
          id="recent"
          title="최근 제출"
          actions={
            <Link href="/submissions" className={styles.more}>
              모두 보기
            </Link>
          }
        >
          <Card>
            <ul className={styles.recent}>
              {recent.slice(0, 6).map((s) => (
                <li key={s.id} className={styles.recentItem}>
                  <VerdictBadge verdict={s.verdict} />
                  <span className={styles.recentMain}>
                    {s.userName} · {s.problemTitle} · {s.passed}/{s.total}
                  </span>
                  <span className={styles.muted}>{formatDateTime(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </Section>
        <DataNotice />
      </Container>
    </>
  );
}

export function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DashboardBody />
    </Suspense>
  );
}
