// 사용자와 로그인의 모양입니다.
import { z } from "zod";

// 역할은 셋입니다: 학습자, 기업 담당자, 운영자.
export const roleSchema = z.enum(["learner", "company", "admin"]);
export type Role = z.infer<typeof roleSchema>;

// 역할을 화면 글자로 바꾸는 표입니다.
export const roleLabel: Record<Role, string> = {
  learner: "학습자",
  company: "기업 담당자",
  admin: "운영자",
};

// 로그인한 사용자 정보입니다. 비밀번호는 여기에 절대 넣지 않습니다.
export const sessionUserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  role: roleSchema,
  // 기업 담당자가 아니면 회사 정보는 null입니다.
  companyId: z.string().uuid().nullable(),
  companyName: z.string().nullable(),
});

export type SessionUser = z.infer<typeof sessionUserSchema>;

// 로그인 입력입니다. 문구는 폼에 보여 줄 오류 문구입니다.
export const loginInputSchema = z.object({
  email: z.string().trim().min(1, "이메일을 입력해 주세요.").email("이메일 형식이 아닙니다."),
  password: z.string().min(1, "비밀번호를 입력해 주세요.").max(200),
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// 로그인 결과입니다: 토큰과 사용자 정보.
export const authResultSchema = z.object({
  token: z.string(),
  user: sessionUserSchema,
});

export type AuthResult = z.infer<typeof authResultSchema>;

// 백오피스 사용자 표의 한 줄입니다.
export const userRowSchema = sessionUserSchema.extend({
  createdAt: z.string(),
  submissionCount: z.number().int(),
});

export type UserRow = z.infer<typeof userRowSchema>;
