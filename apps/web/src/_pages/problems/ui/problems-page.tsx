import { LEVELS, levelLabel, parseProblemFilter } from "@unravel/domain";
import { Button, EmptyState, SelectField, TextField } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProblemTable } from "@/entities/problem";
import { getCatalog } from "@/entities/problem/index.server";
import { api, sessionToken } from "@/shared/api/index.server";
import { pageAlternates } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./problems.module.scss";

export const problemsMetadata: Metadata = {
  title: "문제",
  alternates: pageAlternates("/problems"),
};

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function ProblemsBody({ searchParams }: { searchParams: Search }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const filter = parseProblemFilter(await searchParams);
  const [problems, all, statuses] = await Promise.all([
    getCatalog(filter),
    getCatalog(),
    sessionToken().then((token) => api().problemStatuses(token)),
  ]);
  const tags = [...new Set(all.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, "ko"));
  const solved = Object.values(statuses).filter((s) => s === "solved").length;

  return (
    <>
      <search aria-label="문제 찾기">
        <form className={styles.filters}>
          <TextField label="검색어" name="q" defaultValue={filter.q} placeholder="제목·태그" />
          <SelectField
            label="난이도"
            name="level"
            defaultValue={filter.level ? String(filter.level) : ""}
            options={[
              { value: "", label: "전체" },
              ...LEVELS.map((l) => ({ value: String(l), label: `Lv.${l} ${levelLabel[l]}` })),
            ]}
          />
          <SelectField
            label="태그"
            name="tag"
            defaultValue={filter.tag ?? ""}
            options={[{ value: "", label: "전체" }, ...tags.map((t) => ({ value: t, label: t }))]}
          />
          <Button type="submit" variant="primary">
            찾기
          </Button>
        </form>
      </search>
      <p className={styles.count} role="status">
        {problems.length}문제{Object.keys(statuses).length ? ` · 해결 ${solved}` : ""}
      </p>
      {problems.length ? (
        <ProblemTable problems={problems} statuses={statuses} />
      ) : (
        <EmptyState title="조건에 맞는 문제가 없습니다.">검색어나 난이도를 바꿔 보세요.</EmptyState>
      )}
      <DataNotice />
    </>
  );
}

export function ProblemsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Container>
      <PageHeader
        kicker="ARCHIVE OF KNOTS"
        title="문제"
        lead="모든 문제와 해설은 Unravel이 직접 만든 원본입니다. 코드는 브라우저 안에서만 실행됩니다."
      />
      <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
        <ProblemsBody searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
