import { z } from "zod";

export const adminStatsSchema = z.object({
  users: z.number().int(),
  learners: z.number().int(),
  companies: z.number().int(),
  problems: z.number().int(),
  published: z.number().int(),
  submissions: z.number().int(),
  acceptedRate: z.number(),
  assessments: z.number().int(),
  recentDays: z.array(
    z.object({ date: z.string(), submissions: z.number().int(), accepted: z.number().int() }),
  ),
});

export type AdminStats = z.infer<typeof adminStatsSchema>;
