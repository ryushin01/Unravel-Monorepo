// 문제 목록 화면의 정렬·풀이 상태 거르기·쪽 나누기입니다.
// 검색 조건(q·level·tag)은 서비스가 캐시와 함께 처리하고, 여기 있는 것은 목록을 받은 뒤 화면에서 하는 일이라
// 서버(문제 목록 화면)와 정적 데모가 같은 순수 함수를 씁니다.
import { z } from "zod";
import type { ProblemSummary } from "./problem";

// 정렬 방법입니다. level(기본)은 서비스가 준 순서(난이도 → 제목)를 그대로 둡니다.
export const PROBLEM_SORTS = ["level", "accepted", "newest", "popular"] as const;
export type ProblemSort = (typeof PROBLEM_SORTS)[number];
// 선택 상자에 보일 이름입니다. Record라 정렬 방법을 더하고 이름을 빠뜨리면 타입 오류가 납니다.
export const problemSortLabel: Record<ProblemSort, string> = {
  level: "난이도순",
  accepted: "정답률 높은 순",
  newest: "최근 공개순",
  popular: "제출 많은 순",
};

// 내 풀이 상태로 거르기입니다. 로그인한 학습자에게만 보여 줍니다.
export const PROBLEM_STATUS_FILTERS = ["all", "unsolved", "solved", "tried"] as const;
export type ProblemStatusFilter = (typeof PROBLEM_STATUS_FILTERS)[number];
export const problemStatusFilterLabel: Record<ProblemStatusFilter, string> = {
  all: "전체",
  unsolved: "아직 못 푼 문제",
  solved: "해결한 문제",
  tried: "도전 중인 문제",
};

// 한 쪽에 보여 줄 문제 수입니다.
export const PROBLEM_PAGE_SIZE = 20;

export type ProblemListOptions = { sort: ProblemSort; status: ProblemStatusFilter; page: number };

// 이상한 값은 기본값으로 바꿉니다(.catch). 주소는 누구나 고칠 수 있어 그대로 믿지 않습니다.
const optionsSchema = z.object({
  sort: z.enum(PROBLEM_SORTS).catch("level"),
  status: z.enum(PROBLEM_STATUS_FILTERS).catch("all"),
  page: z.coerce.number().int().min(1).max(1_000).catch(1),
});

/** 주소의 ? 뒤 값에서 정렬·상태·쪽을 읽습니다. 값이 여러 개로 오면(?page=1&page=2) 버리고 기본값을 씁니다. */
export function parseProblemListOptions(
  params: Record<string, string | string[] | undefined>,
): ProblemListOptions {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" ? value : undefined;
  };
  return optionsSchema.parse({ sort: one("sort"), status: one("status"), page: one("page") });
}

// 정답률(0~1)입니다. 제출이 없으면 null이라 정답률 정렬에서 맨 뒤로 갑니다.
const rateOf = (p: ProblemSummary) =>
  p.submissionCount ? p.acceptedCount / p.submissionCount : null;

/** 목록을 정렬한 새 배열을 돌려줍니다(원래 배열은 그대로). 값이 같으면 원래 순서를 지킵니다. */
export function sortProblems(problems: ProblemSummary[], sort: ProblemSort): ProblemSummary[] {
  // toSorted는 복사본을 정렬하는 ES2023 메서드이고, 정렬은 같은 값끼리 순서를 지킵니다(안정 정렬).
  switch (sort) {
    case "level":
      return [...problems];
    case "accepted":
      return problems.toSorted((a, b) => (rateOf(b) ?? -1) - (rateOf(a) ?? -1));
    case "newest":
      return problems.toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    case "popular":
      return problems.toSorted((a, b) => b.submissionCount - a.submissionCount);
  }
}

/** 내 풀이 상태로 거릅니다. statuses에 없는 문제는 아직 손대지 않은 문제입니다. */
export function filterByStatus(
  problems: ProblemSummary[],
  statuses: Record<string, "solved" | "tried">,
  status: ProblemStatusFilter,
): ProblemSummary[] {
  if (status === "all") return problems;
  if (status === "unsolved") return problems.filter((p) => statuses[p.slug] !== "solved");
  return problems.filter((p) => statuses[p.slug] === status);
}

/** 한 쪽만 잘라 냅니다. 범위를 넘는 쪽은 마지막 쪽으로 맞추고, start는 그 쪽 첫 문제의 순번(0부터)입니다. */
export function paginate<T>(items: T[], page: number, size = PROBLEM_PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pageCount);
  const start = (current - 1) * size;
  return { items: items.slice(start, start + size), page: current, pageCount, start };
}
