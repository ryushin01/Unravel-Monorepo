// 문제 목록 화면(/problems)입니다. 검색어·난이도·태그로 찾고, 로그인했으면 문제마다 풀이 상태를 보여 줍니다.
import { LEVELS, levelLabel, parseProblemFilter } from "@unravel/domain";
import { Button, EmptyState, SelectField, TextField } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProblemTable } from "@/entities/problem";
import { getCatalog } from "@/entities/problem/index.server";
import { api, sessionToken } from "@/shared/api/index.server";
import { pageAlternates, type SearchParams } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./problems.module.scss";

// 브라우저 탭 제목과 대표 주소·피드 링크입니다.
export const problemsMetadata: Metadata = {
  title: "문제",
  alternates: pageAlternates("/problems"),
};

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function ProblemsBody({ searchParams }: { searchParams: SearchParams }) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 주소의 ?q=…&level=…&tag=… 를 읽어 검색 조건으로 바꿉니다. 이상한 값은 parseProblemFilter(zod)가 걸러 냅니다.
  const filter = parseProblemFilter(await searchParams);
  // 세 가지를 동시에 읽습니다: 조건에 맞는 문제, 전체 문제(태그 목록용), 내 풀이 상태.
  const [problems, all, statuses] = await Promise.all([
    getCatalog(filter),
    getCatalog(),
    // 로그인하지 않았으면 풀이 상태는 빈 객체로 옵니다.
    sessionToken().then((token) => api().problemStatuses(token)),
  ]);
  // 전체 문제의 태그를 모아 겹치는 것을 없애고(Set) 한국어 순서로 정렬합니다.
  const tags = [...new Set(all.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, "ko"));
  // 내가 해결한 문제 수입니다.
  const solved = Object.values(statuses).filter((s) => s === "solved").length;

  return (
    <>
      {/* <search>는 "여기가 찾기 영역"이라는 뜻의 HTML 요소입니다. */}
      <search aria-label="문제 찾기">
        {/* method가 없는 폼은 GET으로 보냅니다. 입력값이 주소의 ?q=… 로 붙어, 자바스크립트 없이도 동작하고 주소를 공유할 수 있습니다. */}
        <form className={styles.filters}>
          {/* defaultValue로 지금 조건을 입력칸에 채워 둡니다. */}
          <TextField label="검색어" name="q" defaultValue={filter.q} placeholder="제목·태그" />
          <SelectField
            label="난이도"
            name="level"
            defaultValue={filter.level ? String(filter.level) : ""}
            options={[
              { value: "", label: "전체" },
              // 난이도 1~5를 선택지로 바꿉니다. 값은 글자여야 해서 String()으로 바꿉니다.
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
      {/* 결과 수입니다. role="status"라 조건을 바꿔 다시 찾으면 화면 읽기 프로그램이 새 수를 읽어 줍니다. */}
      <p className={styles.count} role="status">
        {problems.length}문제{Object.keys(statuses).length ? ` · 해결 ${solved}` : ""}
      </p>
      {/* 결과가 있으면 목록을, 없으면 조건을 바꿔 보라는 안내를 보여 줍니다. */}
      {problems.length ? (
        <ProblemTable problems={problems} statuses={statuses} />
      ) : (
        <EmptyState title="조건에 맞는 문제가 없습니다.">검색어나 난이도를 바꿔 보세요.</EmptyState>
      )}
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function ProblemsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ARCHIVE OF KNOTS"
        title="문제"
        lead="모든 문제와 해설은 Unravel이 직접 만든 원본입니다. 코드는 브라우저 안에서만 실행됩니다."
      />
      {/* 목록이 준비될 때까지 "문제를 불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
        <ProblemsBody searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
