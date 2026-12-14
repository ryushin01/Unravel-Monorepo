import { nextProblem, tagProgress } from "./learning";

// 쉬운 순서(난이도 → 제목)로 늘어선 시험용 문제입니다.
const problems = [
  { slug: "a1", level: 1, tags: ["배열"] },
  { slug: "a2", level: 1, tags: ["문자열"] },
  { slug: "b1", level: 2, tags: ["배열", "해시"] },
  { slug: "b2", level: 2, tags: ["그래프"] },
  { slug: "c1", level: 3, tags: ["배열"] },
];

describe("nextProblem", () => {
  it("내 학습 화면: 도전 중인 문제를 먼저, 없으면 가장 쉬운 안 푼 문제를 권한다", () => {
    expect(nextProblem(problems, { a1: "solved", b2: "tried" })?.slug).toBe("b2");
    expect(nextProblem(problems, { a1: "solved" })?.slug).toBe("a2");
    expect(nextProblem(problems, {})?.slug).toBe("a1");
  });

  it("문제 화면: 같은 난이도·같은 태그 → 같은 난이도 → 한 단계 위 순서로 권한다", () => {
    const current = { slug: "b2", level: 2, tags: ["배열"] };
    expect(nextProblem(problems, {}, current)?.slug).toBe("b1");
    expect(nextProblem(problems, { b1: "solved" }, current)?.slug).toBe("c1");
    // 지금 문제의 태그와 겹치는 문제가 같은 난이도에 없으면 같은 난이도의 다른 문제가 먼저입니다.
    expect(nextProblem(problems, {}, { slug: "b1", level: 2, tags: ["트리"] })?.slug).toBe("b2");
  });

  it("어려운 쪽을 다 풀었으면 더 쉬운 안 푼 문제로 돌아가고, 다 풀었으면 null이다", () => {
    const current = { slug: "c1", level: 3, tags: ["배열"] };
    expect(nextProblem(problems, { b1: "solved", b2: "solved" }, current)?.slug).toBe("a1");
    const all = Object.fromEntries(problems.map((p) => [p.slug, "solved" as const]));
    expect(nextProblem(problems, all)).toBeNull();
    expect(nextProblem(problems, all, current)).toBeNull();
  });
});

describe("tagProgress", () => {
  it("태그별로 전체·해결 수를 세고, 문제가 많은 태그부터 가나다순으로 늘어놓는다", () => {
    expect(tagProgress(problems, { a1: "solved", c1: "tried", b1: "solved" })).toEqual([
      { tag: "배열", solved: 2, total: 3 },
      { tag: "그래프", solved: 0, total: 1 },
      { tag: "문자열", solved: 0, total: 1 },
      { tag: "해시", solved: 1, total: 1 },
    ]);
  });
});
