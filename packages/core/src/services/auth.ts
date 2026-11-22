import {
  type AuthResult,
  loginInputSchema,
  type Role,
  roleSchema,
  type SessionUser,
} from "@unravel/domain";
import { eq, type SQL } from "drizzle-orm";
import { verifyPassword } from "../auth/password";
import { isDemoMode, signToken, verifyToken } from "../auth/token";
import type { Db } from "../db/client";
import { companies, users } from "../db/schema";
import { AppError, validate } from "../errors";
import { seedAccounts } from "../seed";

async function loadUser(
  db: Db,
  where: SQL,
): Promise<(SessionUser & { passwordHash: string }) | null> {
  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      companyId: users.companyId,
      companyName: companies.name,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(where)
    .limit(1);
  if (!row) return null;
  return { ...row, companyName: row.companyName ?? null };
}

function issue(user: SessionUser): AuthResult {
  return { token: signToken({ sub: user.id, role: user.role }), user };
}

const strip = ({
  passwordHash: _hash,
  ...user
}: SessionUser & { passwordHash: string }): SessionUser => user;

export async function login(db: Db, input: unknown): Promise<AuthResult> {
  const { email, password } = validate(loginInputSchema, input);
  const user = await loadUser(db, eq(users.email, email.toLowerCase()));
  // 계정이 없어도 같은 문구를 보여 준다(가입 여부를 드러내지 않음).
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError("UNAUTHORIZED", "이메일 또는 비밀번호가 맞지 않습니다.");
  }
  return issue(strip(user));
}

const demoAccountOf: Record<Role, string> = {
  learner: seedAccounts.learner.email,
  company: seedAccounts.company.email,
  admin: seedAccounts.admin.email,
};

/** 공개 데모의 둘러보기 버튼. 데모 모드가 아니면 막는다. */
export async function demoLogin(db: Db, role: unknown): Promise<AuthResult> {
  if (!isDemoMode())
    throw new AppError("FORBIDDEN", "데모 모드에서만 둘러보기로 들어갈 수 있습니다.");
  const parsed = validate(roleSchema, role);
  const user = await loadUser(db, eq(users.email, demoAccountOf[parsed]));
  if (!user)
    throw new AppError("NOT_FOUND", "데모 계정을 찾지 못했습니다. 데모 데이터를 초기화해 주세요.");
  return issue(strip(user));
}

/** 토큰으로 사용자를 찾는다. 없거나 만료되었으면 null. */
export async function actorFromToken(
  db: Db,
  token: string | null | undefined,
): Promise<SessionUser | null> {
  if (!token) return null;
  let sub: string;
  try {
    sub = verifyToken(token).sub;
  } catch {
    return null;
  }
  const user = await loadUser(db, eq(users.id, sub));
  return user ? strip(user) : null;
}

export function requireActor(actor: SessionUser | null, ...roles: Role[]): SessionUser {
  if (!actor) throw new AppError("UNAUTHORIZED", "로그인이 필요합니다.");
  if (roles.length > 0 && !roles.includes(actor.role)) {
    throw new AppError("FORBIDDEN", "이 기능을 쓸 권한이 없습니다.");
  }
  return actor;
}
