// 문제에 관한 스키마와 타입, 그리고 관련 도우미입니다.
import { z } from "zod";
import { contentDocSchema } from "./content";
import { testCaseSchema } from "./judge";

// 난이도 5단계입니다: 입문 → 초급 → 중급 → 상급 → 최상급. as const는 값을 바뀌지 않는 글자 그대로의 타입으로 고정합니다.
export const LEVELS = [1, 2, 3, 4, 5] as const;
// 1~5 가운데 하나만 받습니다.
export const levelSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);
export type Level = z.infer<typeof levelSchema>;

// 난이도를 화면 글자로 바꾸는 표입니다. Record<Level, string>이라 한 단계라도 빠뜨리면 타입 오류가 납니다.
export const levelLabel: Record<Level, string> = {
  1: "입문",
  2: "초급",
  3: "중급",
  4: "상급",
  5: "최상급",
};

// 숫자를 난이도로 바꿉니다. 범위 밖이면 null을 돌려줍니다.
export function toLevel(value: unknown): Level | null {
  const parsed = levelSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

// 채점 제한의 기본값입니다. 시간은 사례 하나마다 적용합니다.
export const DEFAULT_TIME_LIMIT_MS = 2_000;
export const DEFAULT_MEMORY_LIMIT_MB = 256;
// 운영자가 정할 수 있는 시간 제한의 범위입니다.
export const timeLimitSchema = z
  .number()
  .int("시간 제한은 정수(밀리초)입니다.")
  .min(500, "시간 제한은 500ms 이상입니다.")
  .max(10_000, "시간 제한은 10,000ms 이하입니다.");
// 메모리 제한의 범위입니다(브라우저 워커는 메모리를 잴 수 없어 안내용입니다).
export const memoryLimitSchema = z
  .number()
  .int("메모리 제한은 정수(MB)입니다.")
  .min(16, "메모리 제한은 16MB 이상입니다.")
  .max(1_024, "메모리 제한은 1,024MB 이하입니다.");

// 시간 제한을 "2초", "1.5초"처럼 적습니다. Number()로 다시 감싸 "2.00"이 "2"가 되게 합니다.
export function formatTimeLimit(ms: number): string {
  return `${Number((ms / 1000).toFixed(2))}초`;
}

// 메모리 제한을 "256MB"처럼 적습니다.
export function formatMemoryLimit(mb: number): string {
  return `${mb.toLocaleString("en-US")}MB`;
}

// 풀이를 제출할 수 있는 언어입니다. 채점 워커가 JavaScript만 실행하므로 지금은 하나입니다.
export const LANGUAGES = ["javascript"] as const;
export const languageSchema = z.enum(LANGUAGES);
export type Language = z.infer<typeof languageSchema>;
export const languageLabel: Record<Language, string> = { javascript: "JavaScript" };

// 모범 답안 하나입니다(언어와 코드).
export const modelAnswerSchema = z.object({
  language: languageSchema,
  code: z.string().trim().min(1, "모범 답안 코드를 입력해 주세요.").max(10_000),
});
export type ModelAnswer = z.infer<typeof modelAnswerSchema>;

// 모범 답안 해설입니다: 접근 방법, 핵심 아이디어, 시간·공간 복잡도, 흔한 실수, 언어별 모범 답안.
export const editorialSchema = z.object({
  approach: contentDocSchema,
  keyIdea: contentDocSchema,
  timeComplexity: z.string().trim().min(1, "시간 복잡도를 입력해 주세요.").max(40),
  spaceComplexity: z.string().trim().min(1, "공간 복잡도를 입력해 주세요.").max(40),
  complexityNote: z.string().trim().max(400),
  // 흔한 실수는 1~8개입니다.
  pitfalls: z
    .array(z.string().trim().min(1).max(200))
    .min(1, "흔한 실수를 1개 이상 적어 주세요.")
    .max(8),
  // 모범 답안은 언어마다 하나입니다. refine은 "이 조건도 맞아야 한다"는 추가 검사를 붙입니다.
  modelAnswers: z
    .array(modelAnswerSchema)
    .min(1, "모범 답안이 1개 이상 필요합니다.")
    .max(LANGUAGES.length)
    .refine(
      (answers) => new Set(answers.map((a) => a.language)).size === answers.length,
      "언어마다 모범 답안은 하나입니다.",
    ),
});
export type Editorial = z.infer<typeof editorialSchema>;

// 해설 단계 하나입니다.
export const stepSchema = z.object({
  title: z.string().trim().min(1, "단계 제목을 입력해 주세요.").max(60),
  body: contentDocSchema,
});

export type Step = z.infer<typeof stepSchema>;

// 목록에 보여 줄 문제 요약입니다.
export const problemSummarySchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  title: z.string(),
  level: levelSchema,
  tags: z.array(z.string()),
  summary: z.string(),
  published: z.boolean(),
  acceptedCount: z.number().int(),
  submissionCount: z.number().int(),
  // 마지막으로 고친 때(ISO)입니다. 피드·사이트맵의 갱신 시각으로 씁니다.
  updatedAt: z.string(),
});

export type ProblemSummary = z.infer<typeof problemSummarySchema>;

// 학습자에게 보여 주는 문제입니다. 숨은 테스트는 빠져 있고 개수(hiddenCount)만 있습니다.
export const problemDetailSchema = problemSummarySchema.extend({
  statement: contentDocSchema,
  starterCode: z.string(),
  examples: z.array(testCaseSchema),
  steps: z.array(stepSchema),
  hiddenCount: z.number().int(),
  timeLimitMs: z.number().int(),
  memoryLimitMb: z.number().int(),
  // 모범 답안 해설입니다. 코딩 테스트 응시 화면에는 null로 내려갑니다(시험 중에 답을 볼 수 없게).
  editorial: editorialSchema.nullable(),
});

export type ProblemDetail = z.infer<typeof problemDetailSchema>;

// 백오피스에서 다루는 전체 문제입니다. 숨은 테스트와 참고 풀이가 더해집니다.
export const problemFullSchema = problemDetailSchema.extend({
  hiddenTests: z.array(testCaseSchema),
  referenceSolution: z.string(),
});

export type ProblemFull = z.infer<typeof problemFullSchema>;

// 제출 채점에 쓰는 전체 테스트(예시 + 숨은 테스트)와 사례마다의 시간 제한입니다.
export const judgeCasesSchema = z.object({
  cases: z.array(testCaseSchema),
  timeLimitMs: z.number().int().positive(),
});
export type JudgeCases = z.infer<typeof judgeCasesSchema>;

// 주소 이름(slug)의 규칙입니다: 영문 소문자·숫자·하이픈, 3~60자.
export const slugSchema = z
  .string()
  .trim()
  .min(3, "주소 이름은 3자 이상입니다.")
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "영문 소문자·숫자·하이픈만 씁니다.");

// 백오피스에서 문제를 저장할 때 받는 입력입니다. 문구는 폼에 보여 줄 오류 문구입니다.
export const problemInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, "제목은 2자 이상입니다.").max(60),
  level: levelSchema,
  tags: z.array(z.string().trim().min(1).max(20)).max(6),
  summary: z.string().trim().min(5, "한 줄 소개는 5자 이상입니다.").max(140),
  statement: contentDocSchema,
  starterCode: z.string().max(5_000),
  examples: z.array(testCaseSchema).min(1, "예시 테스트가 1개 이상 필요합니다.").max(10),
  hiddenTests: z.array(testCaseSchema).max(40),
  steps: z.array(stepSchema).min(1, "해설 단계가 1개 이상 필요합니다.").max(10),
  referenceSolution: z.string().max(10_000),
  timeLimitMs: timeLimitSchema,
  memoryLimitMb: memoryLimitSchema,
  editorial: editorialSchema.nullable(),
  published: z.boolean(),
});

export type ProblemInput = z.infer<typeof problemInputSchema>;

// 문제 목록의 검색 조건입니다. 모두 없어도 됩니다(optional).
export const problemFilterSchema = z.object({
  q: z.string().trim().max(40).optional(),
  level: levelSchema.optional(),
  tag: z.string().trim().max(20).optional(),
});

export type ProblemFilter = z.infer<typeof problemFilterSchema>;

// 주소의 ? 뒤 값(글자)을 검색 조건으로 바꿉니다. 잘못된 값은 버립니다.
export function parseProblemFilter(
  params: Record<string, string | string[] | undefined>,
): ProblemFilter {
  // 값이 글자 하나이고 비어 있지 않을 때만 씁니다(?q=a&q=b처럼 여러 개면 버립니다).
  const pick = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.trim() ? value : undefined;
  };
  // 난이도는 숫자로 바꾼 뒤 1~5인지 확인합니다.
  const level = toLevel(Number(pick("level")));
  return problemFilterSchema.parse({
    q: pick("q")?.slice(0, 40),
    level: level ?? undefined,
    tag: pick("tag")?.slice(0, 20),
  });
}
