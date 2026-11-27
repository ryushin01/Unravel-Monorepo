import { LEVELS } from "@unravel/domain";
import { checkProblemSet } from "./problem-sets/check-problems";
import { draftProblem, seedProblems } from "./problems";

// 난이도별 문제 검사는 problem-sets/level-*.test.ts에 있다. 여기서는 전체 묶음과 작성 중 문제를 본다.

checkProblemSet("작성 중 문제", [draftProblem], { published: false });

describe("시드 문제 전체", () => {
  it("주소 이름이 난이도 파일 사이에서도 겹치지 않는다", () => {
    const slugs = [...seedProblems, draftProblem].map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("난이도마다 공개 문제가 6개 이상이다", () => {
    for (const level of LEVELS) {
      expect(seedProblems.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(6);
    }
  });

  it("공개 시각이 모두 다르다", () => {
    const times = [...seedProblems, draftProblem].map((p) => p.publishedAt);
    expect(new Set(times).size).toBe(times.length);
  });
});
