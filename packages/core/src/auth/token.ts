// 로그인 토큰(JWT)을 만들고 확인하는 파일입니다(서버 전용).
// JWT는 "누구인지"를 적고 서버의 비밀 키로 서명한 글자입니다. 서명이 맞으면 서버가 발급한 것임을 믿을 수 있어, 로그인 상태를 DB에 저장하지 않아도 됩니다.
import { roleSchema } from "@unravel/domain";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "../errors";

// 토큰에 담는 내용입니다: 사용자 id(sub)와 역할.
const payloadSchema = z.object({ sub: z.string().uuid(), role: roleSchema });
export type TokenPayload = z.infer<typeof payloadSchema>;

// 토큰의 유효 기간입니다(7일, 초 단위).
export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// 공개 데모 전용 서명 키입니다. 데모 배포는 서버마다 새로 시드한 메모리 DB만 쓰므로, 이 키로 얻을 수 있는 것은 시드 데이터뿐입니다.
// 비밀이 아니며, 데모가 아닌 운영에서는 JWT_SECRET이 없으면 서버가 시작하지 않습니다.
const PUBLIC_DEMO_KEY = "unravel-public-demo-signing-key-not-a-secret";
// 로컬 개발용 키입니다. 이것도 비밀이 아닙니다.
const DEV_KEY = "unravel-local-development-key-not-a-secret";

// 데모 모드인지입니다.
export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO === "1" || process.env.DEMO_MODE === "1";
}

// 서명에 쓸 키를 고릅니다.
export function jwtSecret(): string {
  const configured = process.env.JWT_SECRET;
  // 환경 변수에 32자 이상의 키가 있으면 그것을 씁니다.
  if (configured && configured.length >= 32) return configured;
  // 데모면 공개 키, 개발 중이면 개발 키를 씁니다.
  if (isDemoMode()) return PUBLIC_DEMO_KEY;
  if (process.env.NODE_ENV !== "production" || process.env.UNRAVEL_LOCAL === "1") return DEV_KEY;
  // 운영인데 키가 없으면 오류로 멈춥니다. 약한 키로 조용히 도는 것보다 멈추는 편이 안전합니다.
  throw new Error("JWT_SECRET(32자 이상)이 없습니다. 운영에서는 반드시 설정해야 합니다.");
}

// 토큰을 만듭니다. HS256으로 서명하고 유효 기간을 넣습니다.
export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, jwtSecret(), { algorithm: "HS256", expiresIn: TOKEN_MAX_AGE_SECONDS });
}

// 토큰을 확인해 내용을 돌려줍니다.
export function verifyToken(token: string): TokenPayload {
  try {
    // 알고리즘을 HS256으로 못 박습니다. 토큰이 스스로 "서명 없음(none)"이라고 주장하는 공격을 막습니다.
    const decoded = jwt.verify(token, jwtSecret(), { algorithms: ["HS256"] });
    // 서명이 맞아도 내용의 모양을 zod로 한 번 더 확인합니다.
    return payloadSchema.parse(decoded);
  } catch {
    // 어떤 이유로 실패했든 같은 문구로 답합니다.
    throw new AppError("UNAUTHORIZED", "로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
}
