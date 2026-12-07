// 백오피스 첫 화면(대시보드)입니다. 운영 숫자, 최근 14일 제출 막대그래프, 최근 제출을 보여 줍니다.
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

// 브라우저 탭에 보일 제목입니다.
export const dashboardMetadata: Metadata = { title: "대시보드" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function DashboardBody() {
  // "use no memo"는 React Compiler의 자동 메모를 끄는 지시문입니다. 정적 데모가 이 함수를 컴포넌트가 아닌 일반 함수로 부르기 때문입니다.
  "use no memo";
  // 운영자가 아니면 로그인 화면으로 보냅니다. 운영자면 사용자 정보를 돌려줍니다.
  const user = await requireAdmin();
  const token = await sessionToken();
  // 통계와 최근 제출은 서로 기다릴 필요가 없어 동시에 요청합니다.
  const [stats, recent] = await Promise.all([
    api().adminStats(token),
    api().adminListSubmissions(token),
  ]);
  // 막대 높이의 기준이 되는 가장 큰 제출 수입니다. 모두 0일 때 0으로 나누지 않도록 최소 1로 둡니다.
  const max = Math.max(1, ...stats.recentDays.map((d) => d.submissions));
  // 운영 현황 카드에 보여 줄 "이름·값·설명" 목록입니다. 화면 코드에서 같은 모양을 되풀이하지 않으려고 배열로 만듭니다.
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
      {/* 하늘 배경이 있는 큰 제목 영역입니다. */}
      <SkyHero
        title="대시보드"
        line={`${user.name}님, 오늘의 매듭 상황입니다.`}
        sub="아래로 내려 운영 현황과 최근 제출을 살펴보세요."
      />
      <Container>
        {/* 화면에 들어오면 낱말마다 색이 차오르는 큰 문장입니다. */}
        <Statement
          text={`제출 ${stats.submissions}건, 정답률 ${stats.acceptedRate}%. 엉킨 문제를 한 가닥씩 풀어 가고 있습니다.`}
          by="2026 · Unravel Operations"
        />
        <Section id="overview" title="운영 현황">
          {/* "이름 – 값" 묶음이라 <dl>을 씁니다. */}
          <dl className={styles.stats}>
            {overview.map((item) => (
              // 카드 하나가 항목 하나입니다. 이름(label)이 겹치지 않아 key로 씁니다.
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
            {/* <figure>는 그림과 그 설명(figcaption)을 묶는 요소입니다. */}
            <figure className={styles.chart}>
              {/* 막대그래프는 눈으로 보는 그림이라 화면 읽기 프로그램에는 숨기고, 같은 내용을 아래 표로 전합니다. */}
              <div className={styles.bars} aria-hidden="true">
                {stats.recentDays.map((day) => (
                  <div key={day.date} className={styles.barCol}>
                    <span
                      className={styles.bar}
                      // 그날의 제출 수를 가장 큰 날 기준 백분율 높이로 바꿉니다.
                      style={{ height: `${(day.submissions / max) * 100}%` }}
                    >
                      <span
                        className={styles.barAccepted}
                        style={{
                          // 막대 안쪽에 정답 비율만큼 색을 채웁니다. 제출이 0이면 0%입니다.
                          height: `${day.submissions ? (day.accepted / day.submissions) * 100 : 0}%`,
                        }}
                      />
                    </span>
                    {/* 날짜에서 "일"만 잘라 보여 줍니다(2026-12-08 → 08). */}
                    <span className={styles.barLabel}>{day.date.slice(8)}</span>
                  </div>
                ))}
              </div>
              {/* 범례입니다. 색 견본은 꾸밈이라 숨기고 글자("제출", "정답")로 뜻을 전합니다. */}
              <figcaption className={styles.legend}>
                <span className={styles.keyAll} aria-hidden="true" /> 제출{" "}
                <span className={styles.keyOk} aria-hidden="true" /> 정답
              </figcaption>
              {/* 눈에는 보이지 않는 표입니다. 화면 읽기 프로그램 사용자는 이 표로 날짜별 숫자를 읽습니다. */}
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
                      {/* 줄의 제목 칸에는 scope="row"를 붙입니다. */}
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
          // 구역 제목 오른쪽에 "모두 보기" 링크를 둡니다.
          actions={
            <Link href="/submissions" className={styles.more}>
              모두 보기
            </Link>
          }
        >
          <Card>
            <ul className={styles.recent}>
              {/* 최근 제출 가운데 6건만 보여 줍니다. */}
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
        {/* API·DB에 닿지 못해 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
        <DataNotice />
      </Container>
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다. 본문이 준비될 때까지 "불러오는 중"을 보여 줍니다.
export function DashboardPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DashboardBody />
    </Suspense>
  );
}
