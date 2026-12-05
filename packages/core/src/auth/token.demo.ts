// 정적 데모(브라우저) 빌드에서 token.ts 대신 쓰인다(next.config의 turbopack.resolveExtensions).
// 토큰과 데이터가 모두 방문자 브라우저 안에만 있어 서명할 비밀이 없으므로, 만료 시각을 담은 서명 없는 base64url JSON을 쓴다.
// 서버 빌드는 jsonwebtoken(HS256)을 그대로 쓴다.
import { roleSchema } from "@unravel/domain";
import { z } from "zod";
import { AppError } from "../errors";

const payloadSchema = z.object({ sub: z.string().uuid(), role: roleSchema, exp: z.number() });
export type TokenPayload = { sub: string; role: z.infer<typeof roleSchema> };

export const TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO === "1";
}

const encode = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

const decode = (text: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0)),
  );

export function signToken(payload: TokenPayload): string {
  const exp = Math.floor(Date.now() / 1000) + TOKEN_MAX_AGE_SECONDS;
  return `demo.${encode(JSON.stringify({ ...payload, exp }))}`;
}

export function verifyToken(token: string): TokenPayload {
  try {
    const [scheme, body] = token.split(".");
    if (scheme !== "demo" || !body) throw new Error("형식");
    const { sub, role, exp } = payloadSchema.parse(JSON.parse(decode(body)));
    if (exp * 1000 < Date.now()) throw new Error("만료");
    return { sub, role };
  } catch {
    throw new AppError("UNAUTHORIZED", "로그인이 만료되었습니다. 다시 로그인해 주세요.");
  }
}
