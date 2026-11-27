import {
  markdownCodeBlocks,
  problemInputSchema,
  stableStringify,
  type TestCase,
  toMarkdownSource,
} from "@unravel/domain";
import { createJudgeCore } from "@unravel/judge";
import type { SeedProblem } from "./shared";

// 시드 문제를 검사하는 공용 테스트. 난이도별 테스트 파일(level-*.test.ts)이 부른다.
// 채점기(createJudgeCore)는 브라우저 워커 안에서 도는 코드와 같은 것이므로, 여기서 통과하면 실제 채점도 통과한다.

const core = createJudgeCore();

const casesOf = (problem: SeedProblem): TestCase[] => [...problem.examples, ...problem.hiddenTests];

/** 코드가 모든 테스트를 통과하는지 확인하고, 사례마다 걸린 시간(ms) 가운데 가장 긴 값을 돌려준다. */
function expectAllPass(code: string, problem: SeedProblem): number {
  let slowest = 0;
  for (const testCase of casesOf(problem)) {
    const result = core.run({ code, entry: "solution", args: testCase.args });
    expect(result).toMatchObject({ ok: true, actual: stableStringify(testCase.expected) });
    slowest = Math.max(slowest, result.durationMs);
  }
  return slowest;
}

/** 해설 단계에 실린 코드 블록 가운데 solution 함수 전체가 있는 것(힙 예시는 건너뜀). */
function stepSolutions(problem: SeedProblem): string[] {
  return problem.steps
    .flatMap((s) => markdownCodeBlocks(toMarkdownSource(s.body)))
    .map((block) => block.code)
    .filter((code) => code.startsWith("function solution") && !code.includes("MinHeap"));
}

export function checkProblemSet(name: string, problems: SeedProblem[], { published = true } = {}) {
  const table: [string, SeedProblem][] = problems.map((p) => [p.slug, p]);

  describe(name, () => {
    it("주소 이름이 겹치지 않는다", () => {
      const slugs = problems.map((p) => p.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    });

    it.each(table)("%s: 백오피스 입력 규칙을 통과한다", (_slug, problem) => {
      const { publishedAt: _at, ...input } = problem;
      const parsed = problemInputSchema.safeParse({ ...input, published });
      expect(parsed.error?.issues ?? []).toEqual([]);
      expect(Number.isNaN(Date.parse(problem.publishedAt))).toBe(false);
    });

    it.each(table)("%s: 참고 풀이가 모든 테스트를 시간 제한 안에 통과한다", (_slug, problem) => {
      const slowest = expectAllPass(problem.referenceSolution, problem);
      // 채점은 학습자 브라우저에서 하므로 기준 풀이는 시간 제한 안에 넉넉히 끝나야 한다.
      expect(slowest).toBeLessThan(problem.timeLimitMs);
    });

    it.each(table)("%s: 해설의 solution 코드 단계가 실제로 맞다", (_slug, problem) => {
      for (const code of stepSolutions(problem)) expectAllPass(code, problem);
    });

    if (!published) return;

    it.each(table)("%s: 본문이 마크다운이고, 해설 단계에서 코드 블록을 찾는다", (_slug, p) => {
      const bodies = [p.statement, ...p.steps.map((s) => s.body)];
      expect(bodies.map((c) => c.type)).not.toContain("doc");
      const blocks = p.steps.flatMap((s) => markdownCodeBlocks(toMarkdownSource(s.body)));
      expect(blocks.length).toBeGreaterThan(0);
    });

    it.each(table)("%s: 예시 2개 이상, 숨은 테스트 5개 이상(경계값 포함)", (_slug, problem) => {
      expect(problem.examples.length).toBeGreaterThanOrEqual(2);
      expect(problem.hiddenTests.length).toBeGreaterThanOrEqual(5);
    });

    it.each(table)("%s: 시작 코드는 정답이 아니다", (_slug, problem) => {
      const passedAll = casesOf(problem).every((testCase) => {
        const result = core.run({
          code: problem.starterCode,
          entry: "solution",
          args: testCase.args,
        });
        return result.ok && result.actual === stableStringify(testCase.expected);
      });
      expect(passedAll).toBe(false);
    });

    it.each(table)(
      "%s: 모범 답안 해설이 있고, 언어별 모범 답안이 모든 테스트를 통과한다",
      (_slug, problem) => {
        const { editorial } = problem;
        expect(editorial).toBeTruthy();
        if (!editorial) return;
        expect(editorial.pitfalls.length).toBeGreaterThanOrEqual(2);
        expect(editorial.timeComplexity).toMatch(/^O\(/);
        expect(editorial.spaceComplexity).toMatch(/^O\(/);
        for (const answer of editorial.modelAnswers) {
          const slowest = expectAllPass(answer.code, problem);
          expect(slowest).toBeLessThan(problem.timeLimitMs);
        }
      },
    );
  });
}
