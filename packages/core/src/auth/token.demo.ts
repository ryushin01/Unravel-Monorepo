// 정적 데모(브라우저) 빌드에서 token.ts 대신 연결되는 파일입니다.
// 토큰과 데이터가 모두 방문자 브라우저 안에만 있어 서명할 비밀이 없습니다. 그래서 만료 시각을 담은 "서명 없는 base64url JSON"을 씁니다.
// 서버 빌드는 jsonwebtoken(HS256 서명)을 그대로 씁니다.
import { roleSchema } from "@unravel/domain";
import { z } from "zod";
import { AppError } from "../errors";

// 토큰에 담는 내용입니다: 사용자 id(sub), 역할, 만료 시각(exp, 초).
const payloadSchema = z.object({ sub: z.string().uuid(), role: roleSchema, exp: z.number() });
export type TokenPayload = { sub: string; role: z.infer<typeof roleSchema> };

// 토큰의 유효 기간입니다(7일, 초 단위).
export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

// 데모 모드인지입니다.
export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO === "1";
}

// 글자를 base64url로 바꿉니다. base64의 +, /, = 는 주소에 쓰기 불편해 -, _ 로 바꾸고 =는 뗍니다.
const encode = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

// base64url을 다시 글자로 되돌립니다.
const decode = (text: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0)),
  );

// 토큰을 만듭니다. 지금 시각에 유효 기간을 더해 만료 시각을 넣습니다.
export function signToken(payload: TokenPayload): string {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_MAX_AGE_SECONDS;
  return `demo.${encode(JSON.stringify({ ...payload, exp }))}`;
}

// 토큰을 확인해 내용을 돌려줍니다. 모양이 틀리거나 만료됐으면 "로그인 만료" 오류를 던집니다.
export function verifyToken(token: string): TokenPayload {
  try {
    const [scheme, body] = token.split(".");
    if (scheme !== "demo" || !body) throw new Error("형식");
    // JSON으로 읽은 값도 믿지 않고 zod로 모양을 확인합니다.
    const { sub, role, exp } = payloadSchema.parse(JSON.parse(decode(body)));
    // exp는 초 단위라 1000을 곱해 밀리초로 맞춰 지금 시각과 견줍니다.
    if (exp * 1000 < Date.now()) throw new Error("만료");
    return { sub, role };
    // 어떤 이유로 실패했든 같은 문구로 답합니다(왜 틀렸는지 알려 주지 않습니다).
  } catch {
    throw new AppError("UNAUTHORIZED", "로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
}
