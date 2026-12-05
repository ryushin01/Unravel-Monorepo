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

export async function ProblemsBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  await requireAdmin();
  const problems = await api().adminListProblems(await sessionToken());
  return (
    <>
      <Section id="all" title={`모든 문제 · ${problems.length}`}>
        <ul className={styles.grid}>
          {problems.map((p) => (
            <li key={p.id} className={styles.card}>
              <ProblemCover slug={p.slug} level={p.level} />
              <div className={styles.body}>
                <div className={styles.head}>
                  <Link href={`/problems/${p.id}`} className={styles.title}>
                    {p.title}
                  </Link>
                  <span className={styles.slug}>{p.slug}</span>
                </div>
                <p className={styles.summary}>{p.summary}</p>
                <p className={styles.meta}>
                  <LevelBadge level={p.level} />
                  {p.published ? <Badge tone="ok">공개</Badge> : <Badge tone="warn">작성 중</Badge>}
                </p>
                <p className={styles.foot}>
                  <span>{p.tags.join(" · ")}</span>
                  <span>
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

export function ProblemsPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · Knots"
        title="문제 관리"
        lead="문제와 단계별 해설, 모범 답안 해설을 만들고 고칩니다. 모든 문제는 직접 만든 원본만 올립니다."
        actions={
          <Link href="/problems/new" className={buttonClass({ variant: "primary" })}>
            새 문제
          </Link>
        }
      />
      <Suspense fallback={<Loading />}>
        <ProblemsBody />
      </Suspense>
    </Container>
  );
}
