import type { ProblemSummary } from "./problem";
import {
  filterByStatus,
  PROBLEM_PAGE_SIZE,
  paginate,
  parseProblemListOptions,
  sortProblems,
} from "./problem-list";

const make = (slug: string, over: Partial<ProblemSummary> = {}): ProblemSummary => ({
  id: `00000000-0000-4000-8000-${slug.padStart(12, "0")}`,
  slug,
  title: slug,
  level: 1,
  tags: [],
  summary: "",
  published: true,
  acceptedCount: 0,
  submissionCount: 0,
  updatedAt: "2026-11-01T00:00:00.000Z",
  ...over,
});

describe("parseProblemListOptions", () => {
  it("값이 없거나 이상하면 기본값(난이도순·전체·1쪽)을 쓴다", () => {
    expect(parseProblemListOptions({})).toEqual({ sort: "level", status: "all", page: 1 });
    expect(parseProblemListOptions({ sort: "x", status: ["a", "b"], page: "-3" })).toEqual({
      sort: "level",
      status: "all",
      page: 1,
    });
  });

  it("허용한 값만 받는다", () => {
    expect(parseProblemListOptions({ sort: "accepted", status: "unsolved", page: "3" })).toEqual({
      sort: "accepted",
      status: "unsolved",
      page: 3,
    });
  });
});

describe("sortProblems", () => {
  const list = [
    make("a", { submissionCount: 4, acceptedCount: 1, updatedAt: "2026-11-02T00:00:00.000Z" }),
    make("b", { submissionCount: 0, updatedAt: "2026-11-05T00:00:00.000Z" }),
    make("c", { submissionCount: 2, acceptedCount: 2, updatedAt: "2026-11-03T00:00:00.000Z" }),
  ];

  it("난이도순은 받은 순서를 그대로 둔다", () => {
    expect(sortProblems(list, "level").map((p) => p.slug)).toEqual(["a", "b", "c"]);
  });

  it("정답률이 높은 순, 제출이 없는 문제는 맨 뒤", () => {
    expect(sortProblems(list, "accepted").map((p) => p.slug)).toEqual(["c", "a", "b"]);
  });

  it("최신순과 제출 많은 순", () => {
    expect(sortProblems(list, "newest").map((p) => p.slug)).toEqual(["b", "c", "a"]);
    expect(sortProblems(list, "popular").map((p) => p.slug)).toEqual(["a", "c", "b"]);
  });

  it("원래 배열을 바꾸지 않는다", () => {
    sortProblems(list, "newest");
    expect(list.map((p) => p.slug)).toEqual(["a", "b", "c"]);
  });
});

describe("filterByStatus", () => {
  const list = [make("a"), make("b"), make("c")];
  const statuses = { a: "solved", b: "tried" } as const;

  it("풀이 상태로 거른다", () => {
    expect(filterByStatus(list, statuses, "all")).toHaveLength(3);
    expect(filterByStatus(list, statuses, "unsolved").map((p) => p.slug)).toEqual(["b", "c"]);
    expect(filterByStatus(list, statuses, "solved").map((p) => p.slug)).toEqual(["a"]);
    expect(filterByStatus(list, statuses, "tried").map((p) => p.slug)).toEqual(["b"]);
  });
});

describe("paginate", () => {
  const list = Array.from({ length: 45 }, (_, i) => make(String(i)));

  it("쪽마다 정해진 수만큼 자르고 시작 순번을 알려 준다", () => {
    const second = paginate(list, 2);
    expect(PROBLEM_PAGE_SIZE).toBe(20);
    expect(second).toMatchObject({ page: 2, pageCount: 3, start: 20 });
    expect(second.items).toHaveLength(20);
    expect(paginate(list, 3).items).toHaveLength(5);
  });

  it("범위를 넘는 쪽은 마지막 쪽으로, 빈 목록은 1쪽으로", () => {
    expect(paginate(list, 9)).toMatchObject({ page: 3, start: 40 });
    expect(paginate([], 4)).toMatchObject({ page: 1, pageCount: 1, start: 0, items: [] });
  });
});
