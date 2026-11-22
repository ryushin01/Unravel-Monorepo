import { z } from "zod";

export const roleSchema = z.enum(["learner", "company", "admin"]);
export type Role = z.infer<typeof roleSchema>;

export const roleLabel: Record<Role, string> = {
  learner: "학습자",
  company: "기업 담당자",
  admin: "운영자",
};

export const sessionUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  role: roleSchema,
  companyId: z.string().uuid().nullable(),
  companyName: z.string().nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

export const loginInputSchema = z.object({
  email: z.string().trim().min(1, "이메일을 입력해 주세요.").email("이메일 형식이 아닙니다."),
  password: z.string().min(1, "비밀번호를 입력해 주세요.").max(200),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

export const authResultSchema = z.object({
  token: z.string(),
  user: sessionUserSchema,
});

export type AuthResult = z.infer<typeof authResultSchema>;

export const userRowSchema = sessionUserSchema.extend({
  createdAt: z.string(),
  submissionCount: z.number().int(),
});

export type UserRow = z.infer<typeof userRowSchema>;
