import { roleSchema } from "@unravel/domain";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "../errors";

const payloadSchema = z.object({ sub: z.string().uuid(), role: roleSchema });
export type TokenPayload = z.infer<typeof payloadSchema>;

export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * 공개 데모 전용 서명 키. 데모 배포는 서버마다 새로 시드한 메모리 DB만 쓰므로 이 키로 얻는 것은 시드 데이터뿐이다.
 * 비밀이 아니며, 데모가 아닌 운영에서는 JWT_SECRET이 없으면 서버가 시작하지 않는다.
 */
const PUBLIC_DEMO_KEY = "unravel-public-demo-signing-key-not-a-secret";
const DEV_KEY = "unravel-local-development-key-not-a-secret";

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO === "1" || process.env.DEMO_MODE === "1";
}

export function jwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (isDemoMode()) return PUBLIC_DEMO_KEY;
  if (process.env.NODE_ENV !== "production" || process.env.UNRAVEL_LOCAL === "1") return DEV_KEY;
  throw new Error("JWT_SECRET(32자 이상)이 없습니다. 운영에서는 반드시 설정해야 합니다.");
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, jwtSecret(), { algorithm: "HS256", expiresIn: TOKEN_MAX_AGE_SECONDS });
}

export function verifyToken(token: string): TokenPayload {
  try {
    const decoded = jwt.verify(token, jwtSecret(), { algorithms: ["HS256"] });
    return payloadSchema.parse(decoded);
  } catch {
    throw new AppError("UNAUTHORIZED", "로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
}
