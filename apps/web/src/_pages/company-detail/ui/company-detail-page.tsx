import { isAppError } from "@unravel/core";
import type { AssessmentDetail } from "@unravel/domain";
import { Badge, EmptyState, Panel, ScrollRegion, StatusMessage, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { StatusToggle } from "@/features/assessment-manage";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { formatDateTime } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./detail.module.scss";
import { RegradeButton } from "./regrade-button";

export const companyDetailMetadata: Metadata = { title: "코딩 테스트 결과" };

type Params = Promise<{ id: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

export async function CompanyDetailBody({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const [{ id }, search] = await Promise.all([params, searchParams]);
  const user = await getSession();
  if (!user) redirect(`/login?next=/company/${id}`);
  if (user.role !== "company") redirect("/problems");
  let detail: AssessmentDetail;
  try {
    detail = await api().getAssessment(await sessionToken(), id);
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }

  return (
    <>
      <PageHeader
        kicker={`CONSOLE · ${detail.inviteCode}`}
        title={detail.title}
        lead={detail.description || undefined}
        actions={
          <>
            <Link href="/company">목록으로</Link>
            <StatusToggle id={detail.id} status={detail.status} />
          </>
        }
      />
      <StatusMessage tone="ok">
        {search.created ? "코딩 테스트를 만들었습니다. 초대 코드를 지원자에게 보내 주세요." : null}
      </StatusMessage>
      <Panel title="초대" id="invite">
        <dl className={styles.facts}>
          <div>
            <dt>초대 코드</dt>
            <dd className={styles.code}>{detail.inviteCode}</dd>
          </div>
          <div>
            <dt>응시 주소</dt>
            <dd>
              <code>/tests?code={detail.inviteCode}</code>
            </dd>
          </div>
          <div>
            <dt>상태</dt>
            <dd>
              <Badge tone={detail.status === "open" ? "ok" : "neutral"}>
                {detail.status === "open" ? "진행 중" : "마감"}
              </Badge>
            </dd>
          </div>
          <div>
            <dt>응시 시간</dt>
            <dd>{detail.durationMinutes}분</dd>
          </div>
        </dl>
        <ol className={styles.problems}>
          {detail.problems.map((p) => (
            <li key={p.slug}>
              <Link href={`/problems/${p.slug}`}>{p.title}</Link>{" "}
              <span className={styles.muted}>Lv.{p.level}</span>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel title={`지원자 ${detail.attempts.length}명`} id="attempts">
        {detail.attempts.length === 0 ? (
          <EmptyState title="아직 응시한 지원자가 없습니다." />
        ) : (
          <ul className={styles.attempts}>
            {detail.attempts.map((attempt) => (
              <li key={attempt.id} className={styles.attempt}>
                <div className={styles.attemptHead}>
                  <p className={styles.name}>
                    {attempt.candidateName}{" "}
                    <span className={styles.muted}>{attempt.candidateEmail}</span>
                  </p>
                  <p className={styles.score}>{attempt.score}점</p>
                  <p className={styles.muted}>
                    시작 {formatDateTime(attempt.startedAt)} ·{" "}
                    {attempt.finishedAt ? `마침 ${formatDateTime(attempt.finishedAt)}` : "진행 중"}
                  </p>
                </div>
                {attempt.submissions.length ? (
                  <ul className={styles.subs}>
                    {attempt.submissions.map((s) => (
                      <li key={s.id}>
                        <details>
                          <summary>
                            {s.problemTitle} · <VerdictBadge verdict={s.verdict} /> {s.passed}/
                            {s.total} · {formatDateTime(s.createdAt)}
                          </summary>
                          <ScrollRegion
                            className={styles.codeBlock}
                            label={`${s.problemTitle} 제출 코드`}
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
                ) : (
                  <p className={styles.muted}>제출 없음</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
      <DataNotice />
    </>
  );
}

export function CompanyDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <CompanyDetailBody params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
