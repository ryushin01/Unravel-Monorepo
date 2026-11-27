import type { Editorial, Level, MarkdownDoc, Step, TestCase } from "@unravel/domain";
import { doc } from "./markdown";

/** 시드 문제 하나. 백오피스 입력 규칙(problemInputSchema)과 같은 모양에 공개 날짜만 더했다. */
export type SeedProblem = {
  slug: string;
  title: string;
  level: Level;
  /** 문제의 생성·수정 시각(ISO, UTC). 시드할 때마다 같아야 피드·사이트맵이 흔들리지 않는다. */
  publishedAt: string;
  /** 사례 하나의 시간 제한(밀리초). */
  timeLimitMs: number;
  /** 안내용 메모리 제한(MB). */
  memoryLimitMb: number;
  tags: string[];
  summary: string;
  statement: MarkdownDoc;
  starterCode: string;
  examples: TestCase[];
  hiddenTests: TestCase[];
  steps: Step[];
  referenceSolution: string;
  editorial: Editorial | null;
};

export const c = (args: TestCase["args"], expected: TestCase["expected"]): TestCase => ({
  args,
  expected,
});

export const step = (title: string, ...content: Parameters<typeof doc>): Step => ({
  title,
  body: doc(...content),
});

export const starter = (params: string, value: string) =>
  `function solution(${params}) {\n  // 여기에 풀이를 작성하세요.\n  return ${value};\n}\n`;

/** 모범 답안 해설을 만든다. 접근 방법·핵심 아이디어는 문단 배열로 받는다. */
export const editorial = (input: {
  approach: Parameters<typeof doc>;
  keyIdea: Parameters<typeof doc>;
  time: string;
  space: string;
  complexityNote: string;
  pitfalls: string[];
  javascript: string;
}): Editorial => ({
  approach: doc(...input.approach),
  keyIdea: doc(...input.keyIdea),
  timeComplexity: input.time,
  spaceComplexity: input.space,
  complexityNote: input.complexityNote,
  pitfalls: input.pitfalls,
  modelAnswers: [{ language: "javascript", code: input.javascript }],
});
