// 기업 담당자가 코딩 테스트 하나의 초대 정보와 지원자 결과를 보는 화면(/company/<id>)입니다.
import { isAppError } from "@unravel/core";
import type { AssessmentDetail } from "@unravel/domain";
import { Badge, EmptyState, Panel, ScrollRegion, StatusMessage, VerdictBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { StatusToggle } from "@/features/assessment-manage";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { formatDateTime, type SearchParams } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./detail.module.scss";
import { RegradeButton } from "./regrade-button";

// 브라우저 탭에 보일 제목입니다.
export const companyDetailMetadata: Metadata = { title: "코딩 테스트 결과" };

// 주소의 [id] 값은 Promise로 옵니다.
type Params = Promise<{ id: string }>;

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function CompanyDetailBody({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 주소의 id와 ? 뒤의 값을 함께 기다립니다.
  const [{ id }, search] = await Promise.all([params, searchParams]);
  // 로그인한 사용자입니다. 없으면 null입니다.
  const user = await getSession();
  // 로그인하지 않았으면 로그인 화면으로 보내고, 로그인 뒤 이 화면으로 돌아오게 합니다.
  if (!user) redirect(`/login?next=/company/${id}`);
  // 기업 담당자가 아니면 문제 목록으로 보냅니다. 화면에서 막는 것은 안내일 뿐이고, 진짜 권한 확인은 서비스가 다시 합니다.
  if (user.role !== "company") redirect("/problems");
  let detail: AssessmentDetail;
  try {
    detail = await api().getAssessment(await sessionToken(), id);
    // 없는 코딩 테스트이거나 다른 기업의 것이면 "찾을 수 없음"을 보여 줍니다.
  } catch (error) {
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }

  return (
    <>
      {/* 제목 영역 오른쪽(actions)에 목록 링크와 "마감하기/다시 열기" 버튼을 둡니다. */}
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
      {/* 방금 만든 직후(?created=1)에만 안내 문구를 넣습니다. 자리(role="status")는 항상 그려 두어야 화면 읽기 프로그램이 바뀐 내용을 읽습니다. */}
      <StatusMessage tone="ok">
        {search.created ? "코딩 테스트를 만들었습니다. 초대 코드를 지원자에게 보내 주세요." : null}
      </StatusMessage>
      <Panel title="초대" id="invite">
        {/* <dl>은 "이름 – 값" 묶음을 나타내는 요소입니다. dt가 이름, dd가 값입니다. */}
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
              {/* 색만으로 상태를 구분하지 않도록 글자("진행 중", "마감")를 함께 씁니다. */}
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
        {/* 출제 순서가 뜻이 있으므로 <ol>을 씁니다. */}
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
        {/* 응시자가 없으면 빈 상태 문구를, 있으면 목록을 보여 줍니다. */}
        {detail.attempts.length === 0 ? (
          <EmptyState title="아직 응시한 지원자가 없습니다." />
        ) : (
          <ul className={styles.attempts}>
            {detail.attempts.map((attempt) => (
              // 지원자 한 명의 응시 기록입니다.
              <li key={attempt.id} className={styles.attempt}>
                <div className={styles.attemptHead}>
                  <p className={styles.name}>
                    {attempt.candidateName}{" "}
                    <span className={styles.muted}>{attempt.candidateEmail}</span>
                  </p>
                  <p className={styles.score}>{attempt.score}점</p>
                  {/* 마친 응시에는 마친 시각을, 아직이면 "진행 중"을 보여 줍니다. */}
                  <p className={styles.muted}>
                    시작 {formatDateTime(attempt.startedAt)} ·{" "}
                    {attempt.finishedAt ? `마침 ${formatDateTime(attempt.finishedAt)}` : "진행 중"}
                  </p>
                </div>
                {/* 제출이 있으면 제출마다 한 줄씩 보여 줍니다. */}
                {attempt.submissions.length ? (
                  <ul className={styles.subs}>
                    {attempt.submissions.map((s) => (
                      <li key={s.id}>
                        {/* <details>는 자바스크립트 없이 접고 펼치는 네이티브 요소입니다. <summary>가 눌러서 펼치는 제목입니다. */}
                        <details>
                          <summary>
                            {s.problemTitle} · <VerdictBadge verdict={s.verdict} /> {s.passed}/
                            {s.total} · {formatDateTime(s.createdAt)}
                          </summary>
                          {/* 긴 코드는 가로로 넘칠 수 있어 스크롤 영역에 넣습니다. ScrollRegion은 키보드로도 스크롤할 수 있게 초점을 받습니다. */}
                          <ScrollRegion
                            className={styles.codeBlock}
                            label={`${s.problemTitle} 제출 코드`}
                          >
                            <pre>
                              <code>{s.code}</code>
                            </pre>
                          </ScrollRegion>
                          {/* 채점은 지원자 브라우저에서 이뤄지므로, 기록된 결과가 맞는지 검토자 브라우저에서 다시 채점해 볼 수 있습니다. */}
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
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function CompanyDetailPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  return (
    <Container>
      {/* 본문이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <CompanyDetailBody params={params} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
