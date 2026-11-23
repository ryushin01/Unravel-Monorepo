import { z } from "zod";
import { testCaseSchema } from "./judge";
import { richDocSchema } from "./rich-text";

export const LEVELS = [1, 2, 3] as const;
export const levelSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type Level = z.infer<typeof levelSchema>;

export const levelLabel: Record<Level, string> = { 1: "입문", 2: "중급", 3: "심화" };

export const stepSchema = z.object({
  title: z.string().trim().min(1, "단계 제목을 입력해 주세요.").max(60),
  body: richDocSchema,
});

export type Step = z.infer<typeof stepSchema>;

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
  /** 마지막으로 고친 때(ISO). 피드·사이트맵의 갱신 시각으로 쓴다. */
  updatedAt: z.string(),
});

export type ProblemSummary = z.infer<typeof problemSummarySchema>;

/** 학습자에게 보여 주는 문제. 숨은 테스트는 빠져 있다. */
export const problemDetailSchema = problemSummarySchema.extend({
  statement: richDocSchema,
  starterCode: z.string(),
  examples: z.array(testCaseSchema),
  steps: z.array(stepSchema),
  hiddenCount: z.number().int(),
});

export type ProblemDetail = z.infer<typeof problemDetailSchema>;

/** 백오피스에서 다루는 전체 문제 */
export const problemFullSchema = problemDetailSchema.extend({
  hiddenTests: z.array(testCaseSchema),
  referenceSolution: z.string(),
});

export type ProblemFull = z.infer<typeof problemFullSchema>;

export const slugSchema = z
  .string()
  .trim()
  .min(3, "주소 이름은 3자 이상입니다.")
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "영문 소문자·숫자·하이픈만 씁니다.");

export const problemInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: slugSchema,
  title: z.string().trim().min(2, "제목은 2자 이상입니다.").max(60),
  level: levelSchema,
  tags: z.array(z.string().trim().min(1).max(20)).max(6),
  summary: z.string().trim().min(5, "한 줄 소개는 5자 이상입니다.").max(140),
  statement: richDocSchema,
  starterCode: z.string().max(5_000),
  examples: z.array(testCaseSchema).min(1, "예시 테스트가 1개 이상 필요합니다.").max(10),
  hiddenTests: z.array(testCaseSchema).max(40),
  steps: z.array(stepSchema).min(1, "해설 단계가 1개 이상 필요합니다.").max(10),
  referenceSolution: z.string().max(10_000),
  published: z.boolean(),
});

export type ProblemInput = z.infer<typeof problemInputSchema>;

export const problemFilterSchema = z.object({
  q: z.string().trim().max(40).optional(),
  level: levelSchema.optional(),
  tag: z.string().trim().max(20).optional(),
});

export type ProblemFilter = z.infer<typeof problemFilterSchema>;

/** URL 검색어(문자열)를 필터로 바꾼다. 잘못된 값은 버린다. */
export function parseProblemFilter(
  params: Record<string, string | string[] | undefined>,
): ProblemFilter {
  const pick = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.trim() ? value : undefined;
  };
  const level = Number(pick("level"));
  return problemFilterSchema.parse({
    q: pick("q")?.slice(0, 40),
    level: level === 1 || level === 2 || level === 3 ? level : undefined,
    tag: pick("tag")?.slice(0, 20),
  });
}
