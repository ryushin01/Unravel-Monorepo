import { problemInputSchema, stableStringify } from "@unravel/domain";
import { createJudgeCore } from "@unravel/judge";
import { draftProblem, seedProblems } from "./problems";

const core = createJudgeCore();
const all = [...seedProblems, draftProblem];

describe("시드 문제", () => {
  it("주소 이름이 겹치지 않는다", () => {
    const slugs = all.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(all.map((p) => [p.slug, p] as const))(
    "%s: 백오피스 입력 규칙을 통과한다",
    (_slug, problem) => {
      expect(problemInputSchema.safeParse({ ...problem, published: true }).success).toBe(true);
    },
  );

  it.each(all.map((p) => [p.slug, p] as const))(
    "%s: 참고 풀이가 모든 테스트를 통과한다",
    (_slug, problem) => {
      for (const testCase of [...problem.examples, ...problem.hiddenTests]) {
        const result = core.run({
          code: problem.referenceSolution,
          entry: "solution",
          args: testCase.args,
        });
        expect(result).toMatchObject({ ok: true, actual: stableStringify(testCase.expected) });
      }
    },
  );

  it.each(seedProblems.map((p) => [p.slug, p] as const))(
    "%s: 시작 코드는 정답이 아니다",
    (_slug, problem) => {
      const cases = [...problem.examples, ...problem.hiddenTests];
      const passedAll = cases.every((testCase) => {
        const result = core.run({
          code: problem.starterCode,
          entry: "solution",
          args: testCase.args,
        });
        return result.ok && result.actual === stableStringify(testCase.expected);
      });
      expect(passedAll).toBe(false);
    },
  );

  it.each(seedProblems.map((p) => [p.slug, p] as const))(
    "%s: 해설의 마지막 코드 단계가 실제로 맞다",
    (_slug, problem) => {
      // 해설에 실린 코드 블록 가운데 solution 함수 전체가 있는 것은 그대로 실행해 확인한다(힙을 쓰는 예시는 건너뜀).
      const codes = problem.steps
        .flatMap((s) => s.body.content)
        .filter((n) => n.type === "codeBlock")
        .map((n) =>
          n.type === "codeBlock"
            ? (n.content ?? []).map((c) => (c.type === "text" ? c.text : "")).join("")
            : "",
        )
        .filter((code) => code.startsWith("function solution") && !code.includes("MinHeap"));
      for (const code of codes) {
        for (const testCase of [...problem.examples, ...problem.hiddenTests]) {
          const result = core.run({ code, entry: "solution", args: testCase.args });
          expect(result).toMatchObject({ ok: true, actual: stableStringify(testCase.expected) });
        }
      }
    },
  );
});
