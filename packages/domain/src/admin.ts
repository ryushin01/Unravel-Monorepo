// 백오피스 대시보드 통계의 모양입니다(zod 스키마와 그 타입).
import { z } from "zod";

// zod 스키마는 "값이 이 모양인지 실행 중에 확인하는 도구"입니다. API 응답처럼 밖에서 온 값을 확인합니다.
export const adminStatsSchema = z.object({
  users: z.number().int(),
  learners: z.number().int(),
  companies: z.number().int(),
  problems: z.number().int(),
  published: z.number().int(),
  submissions: z.number().int(),
  acceptedRate: z.number(),
  assessments: z.number().int(),
  // 날짜별 제출 수와 정답 수입니다(최근 14일).
  recentDays: z.array(
    z.object({ date: z.string(), submissions: z.number().int(), accepted: z.number().int() }),
  ),
});

// z.infer는 스키마에서 TypeScript 타입을 뽑아냅니다. 스키마와 타입을 따로 적지 않아 둘이 어긋나지 않습니다.
export type AdminStats = z.infer<typeof adminStatsSchema>;
