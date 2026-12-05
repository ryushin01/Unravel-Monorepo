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

export async function SubmissionsBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  await requireAdmin();
  const submissions = await api().adminListSubmissions(await sessionToken());
  return (
    <Section id="log" title={`최근 제출 · ${submissions.length}`}>
      <ul className={styles.list}>
        {submissions.map((s) => (
          <li key={s.id} className={styles.item}>
            <details>
              <summary>
                <VerdictBadge verdict={s.verdict} />{" "}
                <span className={styles.summaryMain}>
                  <strong>{s.problemTitle}</strong> · {s.userName} · {s.passed}/{s.total}
                  {s.attemptId ? " · 코딩 테스트" : ""}
                </span>
                <span className={styles.muted}> {formatDateTime(s.createdAt)}</span>
              </summary>
              <ScrollRegion
                className={styles.code}
                label={`${s.userName}의 ${s.problemTitle} 제출 코드`}
              >
                <pre>
                  <code>{s.code}</code>
                </pre>
              </ScrollRegion>
              <RegradeButton
                slug={s.problemSlug}
                code={s.code}
                recorded={{ passed: s.passed, total: s.total }}
              />
            </details>
          </li>
        ))}
      </ul>
      <DataNotice />
    </Section>
  );
}

export function SubmissionsPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · Log"
        title="제출 기록"
        lead="최근 30일 제출(100건)입니다. 채점은 학습자 브라우저에서 이뤄지므로, 의심스러운 기록은 이 화면에서 다시 채점해 확인합니다."
      />
      <Suspense fallback={<Loading />}>
        <SubmissionsBody />
      </Suspense>
    </Container>
  );
}
