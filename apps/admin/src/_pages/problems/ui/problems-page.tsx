// 문제 관리 화면(/problems)입니다. 공개·작성 중인 모든 문제를 카드로 보여 줍니다.
import { Badge, buttonClass, LevelBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { percent } from "@/shared/lib";
import { Container, Loading, PageHeader, Section } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { ProblemCover } from "./problem-cover";
import styles from "./problems.module.scss";

export const problemsMetadata: Metadata = { title: "문제 관리" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function ProblemsBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 운영자가 아니면 로그인 화면으로 보냅니다.
  await requireAdmin();
  // 작성 중인 문제까지 포함한 전체 목록입니다(운영자 전용).
  const problems = await api().adminListProblems(await sessionToken());
  return (
    <>
      <Section id="all" title={`모든 문제 · ${problems.length}`}>
        <ul className={styles.grid}>
          {problems.map((p) => (
            // 문제 하나가 카드 하나입니다.
            <li key={p.id} className={styles.card}>
              {/* 문제마다 다른 표지 그림입니다. 주소 이름이 같으면 늘 같은 그림입니다. */}
              <ProblemCover slug={p.slug} level={p.level} />
              <div className={styles.body}>
                <div className={styles.head}>
                  {/* 제목을 누르면 편집 화면으로 갑니다. */}
                  <Link href={`/problems/${p.id}`} className={styles.title}>
                    {p.title}
                  </Link>
                  <span className={styles.slug}>{p.slug}</span>
                </div>
                <p className={styles.summary}>{p.summary}</p>
                <p className={styles.meta}>
                  <LevelBadge level={p.level} />
                  {/* 색만으로 구분하지 않도록 "공개", "작성 중"을 글자로 보여 줍니다. */}
                  {p.published ? <Badge tone="ok">공개</Badge> : <Badge tone="warn">작성 중</Badge>}
                </p>
                <p className={styles.foot}>
                  <span>{p.tags.join(" · ")}</span>
                  <span>
                    {/* percent는 제출이 0건이면 "—"를 돌려줍니다(0으로 나누지 않습니다). */}
                    제출 {p.submissionCount} · 정답률 {percent(p.acceptedCount, p.submissionCount)}
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
      <DataNotice />
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function ProblemsPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · Knots"
        title="문제 관리"
        lead="문제와 단계별 해설, 모범 답안 해설을 만들고 고칩니다. 모든 문제는 직접 만든 원본만 올립니다."
        actions={
          // 다른 화면으로 가는 것은 링크입니다. 버튼처럼 보이게 클래스만 붙입니다.
          <Link href="/problems/new" className={buttonClass({ variant: "primary" })}>
            새 문제
          </Link>
        }
      />
      {/* 목록이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <ProblemsBody />
      </Suspense>
    </Container>
  );
}
