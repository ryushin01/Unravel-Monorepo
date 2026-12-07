// 제출 기록 화면(/submissions)입니다. 최근 제출을 펼쳐 코드를 보고, 운영자 브라우저에서 다시 채점해 볼 수 있습니다.
import { ScrollRegion, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Container, Loading, PageHeader, Section } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { RegradeButton } from "./regrade-button";
import styles from "./submissions.module.scss";

export const submissionsMetadata: Metadata = { title: "제출 기록" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function SubmissionsBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 운영자가 아니면 로그인 화면으로 보냅니다.
  await requireAdmin();
  // 최근 30일의 제출(최대 100건)입니다.
  const submissions = await api().adminListSubmissions(await sessionToken());
  return (
    <Section id="log" title={`최근 제출 · ${submissions.length}`}>
      <ul className={styles.list}>
        {submissions.map((s) => (
          // 제출 한 건입니다.
          <li key={s.id} className={styles.item}>
            {/* <details>는 자바스크립트 없이 접고 펼치는 네이티브 요소입니다. <summary>가 눌러서 펼치는 제목입니다. */}
            <details>
              <summary>
                <VerdictBadge verdict={s.verdict} />{" "}
                <span className={styles.summaryMain}>
                  <strong>{s.problemTitle}</strong> · {s.userName} · {s.passed}/{s.total}
                  {/* 코딩 테스트 중에 낸 제출이면 표시를 붙입니다. */}
                  {s.attemptId ? " · 코딩 테스트" : ""}
                </span>
                <span className={styles.muted}> {formatDateTime(s.createdAt)}</span>
              </summary>
              {/* 긴 코드는 가로로 넘칠 수 있어 스크롤 영역에 넣습니다. label은 화면 읽기 프로그램에 알려 줄 영역 이름입니다. */}
              <ScrollRegion
                className={styles.code}
                label={`${s.userName}의 ${s.problemTitle} 제출 코드`}
              >
                <pre>
                  <code>{s.code}</code>
                </pre>
              </ScrollRegion>
              {/* 기록된 결과와 견주어 볼 수 있게 통과 수와 전체 수를 넘깁니다. */}
              <RegradeButton
                slug={s.problemSlug}
                code={s.code}
                recorded={{ passed: s.passed, total: s.total }}
              />
            </details>
          </li>
        ))}
      </ul>
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </Section>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function SubmissionsPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · Log"
        title="제출 기록"
        lead="최근 30일 제출(100건)입니다. 채점은 학습자 브라우저에서 이뤄지므로, 의심스러운 기록은 이 화면에서 다시 채점해 확인합니다."
      />
      {/* 기록이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <SubmissionsBody />
      </Suspense>
    </Container>
  );
}
