// 문제 목록 화면(/problems)입니다. 검색어·난이도·태그로 찾고, 로그인했으면 문제마다 풀이 상태를 보여 줍니다.
import {
  filterByStatus,
  LEVELS,
  levelLabel,
  PROBLEM_SORTS,
  PROBLEM_STATUS_FILTERS,
  paginate,
  parseProblemFilter,
  parseProblemListOptions,
  problemSortLabel,
  problemStatusFilterLabel,
  sortProblems,
} from "@unravel/domain";
import { Button, EmptyState, SelectField, TextField } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ProblemTable } from "@/entities/problem";
import { getCatalog } from "@/entities/problem/index.server";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { pageAlternates, type SearchParams } from "@/shared/lib";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { Pagination } from "./pagination";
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
  const params = await searchParams;
  const filter = parseProblemFilter(params);
  // 정렬·풀이 상태·쪽은 목록을 받은 뒤 화면에서 처리합니다(검색 조건과 달리 캐시 이름에 넣지 않음).
  const options = parseProblemListOptions(params);
  const [problems, all, statuses, user] = await Promise.all([
    getCatalog(filter),
    getCatalog(),
    sessionToken().then((token) => api().problemStatuses(token)),
    getSession(),
  ]);
  const tags = [...new Set(all.flatMap((p) => p.tags))].sort((a, b) => a.localeCompare(b, "ko"));
  const solved = Object.values(statuses).filter((s) => s === "solved").length;
  // 풀이 상태 거르기는 기록이 있는 학습자에게만 뜻이 있습니다. 다른 사람에게는 칸을 보여 주지 않고 무시합니다.
  const isLearner = user?.role === "learner";
  const status = isLearner ? options.status : "all";
  // 거르기 → 정렬 → 쪽 자르기 순서입니다.
  const listed = sortProblems(filterByStatus(problems, statuses, status), options.sort);
  const page = paginate(listed, options.page);
  // 쪽 이동 링크가 검색 조건을 그대로 이어 가도록, 지금 주소의 값 가운데 글자 하나인 것만 모읍니다.
  const kept: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string" && value && key !== "page") kept[key] = value;
  }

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
          <SelectField
            label="정렬"
            name="sort"
            defaultValue={options.sort}
            options={PROBLEM_SORTS.map((value) => ({ value, label: problemSortLabel[value] }))}
          />
          {isLearner ? (
            <SelectField
              label="내 풀이"
              name="status"
              defaultValue={status}
              options={PROBLEM_STATUS_FILTERS.map((value) => ({
                value,
                label: problemStatusFilterLabel[value],
              }))}
            />
          ) : null}
          <Button type="submit" variant="primary">
            찾기
          </Button>
        </form>
      </search>
      {/* 결과 수입니다. role="status"라 조건을 바꿔 다시 찾으면 화면 읽기 프로그램이 새 수를 읽어 줍니다. */}
      <p className={styles.count} role="status">
        {listed.length}문제{Object.keys(statuses).length ? ` · 해결 ${solved}` : ""}
        {page.pageCount > 1 ? ` · ${page.page}/${page.pageCount}쪽` : ""}
      </p>
      {/* 결과가 있으면 목록을, 없으면 조건을 바꿔 보라는 안내를 보여 줍니다. */}
      {page.items.length ? (
        <ProblemTable problems={page.items} statuses={statuses} start={page.start} />
      ) : (
        <EmptyState title="조건에 맞는 문제가 없습니다.">검색어나 난이도를 바꿔 보세요.</EmptyState>
      )}
      <Pagination page={page.page} pageCount={page.pageCount} params={kept} />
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
