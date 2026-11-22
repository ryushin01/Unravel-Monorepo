import { Badge, buttonClass, LevelBadge } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { percent } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./problems.module.scss";

export const problemsMetadata: Metadata = { title: "문제 관리" };

async function Body() {
  await requireAdmin();
  const problems = await api().adminListProblems(await sessionToken());
  return (
    <>
      <table className={styles.table}>
        <caption className={styles.srOnly}>문제 {problems.length}개</caption>
        <thead>
          <tr>
            <th scope="col">제목</th>
            <th scope="col">난이도</th>
            <th scope="col">태그</th>
            <th scope="col">상태</th>
            <th scope="col">제출 · 정답률</th>
          </tr>
        </thead>
        <tbody>
          {problems.map((p) => (
            <tr key={p.id}>
              <th scope="row">
                <Link href={`/problems/${p.id}`}>{p.title}</Link>
                <span className={styles.slug}>{p.slug}</span>
              </th>
              <td>
                <LevelBadge level={p.level} />
              </td>
              <td>{p.tags.join(", ")}</td>
              <td>
                {p.published ? <Badge tone="ok">공개</Badge> : <Badge tone="warn">작성 중</Badge>}
              </td>
              <td>
                {p.submissionCount} · {percent(p.acceptedCount, p.submissionCount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <DataNotice />
    </>
  );
}

export function ProblemsPage() {
  return (
    <Container>
      <PageHeader
        kicker="OPERATIONS · KNOTS"
        title="문제 관리"
        lead="문제와 단계별 해설을 만들고 고칩니다. 모든 문제는 직접 만든 원본만 올립니다."
        actions={
          <Link href="/problems/new" className={buttonClass({ variant: "primary" })}>
            새 문제
          </Link>
        }
      />
      <Suspense fallback={<Loading />}>
        <Body />
      </Suspense>
    </Container>
  );
}
