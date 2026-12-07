// 코딩 테스트(기업이 여는 시험)와 응시의 모양입니다.
import { z } from "zod";
import { problemDetailSchema } from "./problem";
import { submissionDetailSchema } from "./submission";

// 코딩 테스트를 만들 때 받는 입력입니다. 문구는 폼에 그대로 보여 줄 오류 문구입니다.
export const assessmentInputSchema = z.object({
  // trim()은 앞뒤 공백을 떼어 낸 뒤 길이를 봅니다.
  title: z.string().trim().min(2, "제목은 2자 이상입니다.").max(60, "제목은 60자까지입니다."),
  description: z.string().trim().max(500, "안내는 500자까지입니다."),
  // 폼에서 온 값은 글자라서 z.coerce로 숫자로 바꾼 뒤 범위를 확인합니다.
  durationMinutes: z.coerce
    .number({ error: "시간을 숫자로 입력해 주세요." })
    .int("분 단위 정수로 입력해 주세요.")
    .min(10, "10분 이상이어야 합니다.")
    .max(240, "240분 이하여야 합니다."),
  // 출제할 문제의 주소 이름입니다. 1~5개를 고릅니다.
  problemSlugs: z
    .array(z.string().min(1))
    .min(1, "문제를 1개 이상 고르세요.")
    .max(5, "문제는 5개까지 고를 수 있습니다."),
});

// 스키마에서 타입을 뽑아냅니다.
export type AssessmentInput = z.infer<typeof assessmentInputSchema>;

// 상태는 진행 중(open)과 마감(closed) 둘뿐입니다.
export const assessmentStatusSchema = z.enum(["open", "closed"]);

// 목록에 보여 줄 코딩 테스트 요약입니다.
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

// 응시 한 건입니다. finishedAt이 null이면 아직 진행 중입니다.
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

// 결과 화면용 상세입니다. extend는 요약 스키마에 칸을 더합니다.
export const assessmentDetailSchema = assessmentSummarySchema.extend({
  problems: z.array(z.object({ slug: z.string(), title: z.string(), level: z.number().int() })),
  attempts: z.array(
    attemptSchema.extend({
      submissions: z.array(submissionDetailSchema),
    }),
  ),
});

export type AssessmentDetail = z.infer<typeof assessmentDetailSchema>;

// 응시 화면에 필요한 정보입니다. best는 문제별 최고 결과입니다(문제 주소 이름 → 통과/전체).
export const attemptViewSchema = z.object({
  attempt: attemptSchema,
  assessment: assessmentSummarySchema,
  problems: z.array(problemDetailSchema),
  best: z.record(z.string(), z.object({ passed: z.number().int(), total: z.number().int() })),
});

export type AttemptView = z.infer<typeof attemptViewSchema>;

// 초대 코드는 영문·숫자 6자입니다. 소문자로 넣어도 대문자로 바꿔 받아 줍니다.
export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{6}$/, "초대 코드는 영문·숫자 6자입니다.");

// 점수를 계산합니다: 문제마다 가장 많이 통과한 비율의 평균(0~100).
export function scoreOf(
  best: Record<string, { passed: number; total: number }>,
  problemCount: number,
) {
  // 문제가 없으면 0으로 나누지 않도록 0점을 돌려줍니다.
  if (problemCount === 0) return 0;
  // 제출하지 않은 문제는 best에 없어서 0점으로 계산됩니다(문제 수로 나누기 때문).
  const sum = Object.values(best).reduce((acc, b) => acc + (b.total ? b.passed / b.total : 0), 0);
  return Math.round((sum / problemCount) * 100);
}
