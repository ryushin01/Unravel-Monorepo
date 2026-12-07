// 제출(채점 기록)의 모양입니다.
import { z } from "zod";
import { caseResultSchema, verdictSchema } from "./judge";

// 제출할 수 있는 코드 길이의 한도입니다.
export const CODE_LIMIT = 20_000;

// 제출할 때 받는 입력입니다: 문제, 코드, 브라우저에서 채점한 사례별 결과, (응시 중이면) 응시 id.
// 판정(정답·오답)은 받지 않습니다. 서버가 사례별 결과로 다시 계산합니다.
export const submissionInputSchema = z.object({
  problemSlug: z.string().min(1).max(60),
  code: z
    .string()
    .min(1, "코드를 입력해 주세요.")
    .max(CODE_LIMIT, "코드는 2만 자까지 제출할 수 있습니다."),
  // 결과는 1~50건만 받습니다.
  results: z.array(caseResultSchema).min(1).max(50),
  attemptId: z.string().uuid().optional(),
});

export type SubmissionInput = z.infer<typeof submissionInputSchema>;

// 제출 한 건입니다(목록용, 코드 없음).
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

// 코드까지 포함한 제출입니다.
export const submissionDetailSchema = submissionSchema.extend({ code: z.string() });
export type SubmissionDetail = z.infer<typeof submissionDetailSchema>;

// 학습자의 통계입니다: 해결·도전한 문제 수, 제출 수, 난이도별 진행.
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
