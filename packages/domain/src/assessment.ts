import { z } from "zod";
import { problemDetailSchema } from "./problem";
import { submissionDetailSchema } from "./submission";

export const assessmentInputSchema = z.object({
  title: z.string().trim().min(2, "제목은 2자 이상입니다.").max(60, "제목은 60자까지입니다."),
  description: z.string().trim().max(500, "안내는 500자까지입니다."),
  durationMinutes: z.coerce
    .number({ error: "시간을 숫자로 입력해 주세요." })
    .int("분 단위 정수로 입력해 주세요.")
    .min(10, "10분 이상이어야 합니다.")
    .max(240, "240분 이하여야 합니다."),
  problemSlugs: z
    .array(z.string().min(1))
    .min(1, "문제를 1개 이상 고르세요.")
    .max(5, "문제는 5개까지 고를 수 있습니다."),
});

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;

export const assessmentStatusSchema = z.enum(["open", "closed"]);

export const assessmentSummarySchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  durationMinutes: z.number().int(),
  inviteCode: z.string(),
  status: assessmentStatusSchema,
  companyName: z.string(),
  problemCount: z.number().int(),
  attemptCount: z.number().int(),
  createdAt: z.string(),
});

export type AssessmentSummary = z.infer<typeof assessmentSummarySchema>;

export const attemptSchema = z.object({
  id: z.string().uuid(),
  assessmentId: z.string().uuid(),
  candidateName: z.string(),
  candidateEmail: z.string(),
  startedAt: z.string(),
  deadline: z.string(),
  finishedAt: z.string().nullable(),
  score: z.number().int(),
});

export type Attempt = z.infer<typeof attemptSchema>;

export const assessmentDetailSchema = assessmentSummarySchema.extend({
  problems: z.array(z.object({ slug: z.string(), title: z.string(), level: z.number().int() })),
  attempts: z.array(
    attemptSchema.extend({
      submissions: z.array(submissionDetailSchema),
    }),
  ),
});

export type AssessmentDetail = z.infer<typeof assessmentDetailSchema>;

export const attemptViewSchema = z.object({
  attempt: attemptSchema,
  assessment: assessmentSummarySchema,
  problems: z.array(problemDetailSchema),
  best: z.record(z.string(), z.object({ passed: z.number().int(), total: z.number().int() })),
});

export type AttemptView = z.infer<typeof attemptViewSchema>;

export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, "초대 코드는 영문·숫자 6자입니다.");

/** 문제마다 가장 많이 통과한 비율의 평균(0~100) */
export function scoreOf(
  best: Record<string, { passed: number; total: number }>,
  problemCount: number,
) {
  if (problemCount === 0) return 0;
  const sum = Object.values(best).reduce((acc, b) => acc + (b.total ? b.passed / b.total : 0), 0);
  return Math.round((sum / problemCount) * 100);
}
