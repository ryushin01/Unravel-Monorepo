import { z } from "zod";
import { caseResultSchema, verdictSchema } from "./judge";

export const CODE_LIMIT = 20_000;

export const submissionInputSchema = z.object({
  problemSlug: z.string().min(1).max(60),
  code: z
    .string()
    .min(1, "코드를 입력해 주세요.")
    .max(CODE_LIMIT, "코드는 2만 자까지 제출할 수 있습니다."),
  results: z.array(caseResultSchema).min(1).max(50),
  attemptId: z.string().uuid().optional(),
});

export type SubmissionInput = z.infer<typeof submissionInputSchema>;

export const submissionSchema = z.object({
  id: z.string().uuid(),
  problemSlug: z.string(),
  problemTitle: z.string(),
  userName: z.string(),
  verdict: verdictSchema,
  passed: z.number().int(),
  total: z.number().int(),
  durationMs: z.number().int(),
  createdAt: z.string(),
  attemptId: z.string().uuid().nullable(),
});

export type Submission = z.infer<typeof submissionSchema>;

export const submissionDetailSchema = submissionSchema.extend({ code: z.string() });
export type SubmissionDetail = z.infer<typeof submissionDetailSchema>;

export const learnerStatsSchema = z.object({
  solved: z.number().int(),
  attempted: z.number().int(),
  submissions: z.number().int(),
  totalProblems: z.number().int(),
  byLevel: z.array(
    z.object({ level: z.number().int(), solved: z.number().int(), total: z.number().int() }),
  ),
});

export type LearnerStats = z.infer<typeof learnerStatsSchema>;
