// 로그인과 권한 확인 서비스입니다. 서비스는 "업무 규칙"이 있는 곳으로, 웹이 직접 부르든 API가 부르든 같은 규칙이 적용됩니다.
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

// 조건에 맞는 사용자 한 명을 회사 이름과 함께 읽습니다. 비밀번호 해시도 함께 읽지만 밖으로는 내보내지 않습니다.
async function loadUser(
  db: Db,
  where: SQL,
): Promise<(SessionUser & { passwordHash: string }) | null> {
  // 구조 분해로 첫 줄만 꺼냅니다. 줄이 없으면 row는 undefined입니다.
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
  // 회사가 없는 계정은 leftJoin 결과가 비어 있으므로 null로 맞춥니다.
  return { ...row, companyName: row.companyName ?? null };
}

// 토큰을 발급해 사용자 정보와 함께 돌려줍니다.
function issue(user: SessionUser): AuthResult {
  return { token: signToken({ sub: user.id, role: user.role }), user };
}

// 비밀번호 해시를 떼어 낸 사용자 정보만 남깁니다. `passwordHash: _hash, ...user`는 "해시는 버리고 나머지를 user로 모은다"는 뜻입니다.
const strip = ({
  passwordHash: _hash,
  ...user
}: SessionUser & { passwordHash: string }): SessionUser => user;

// 이메일·비밀번호로 로그인합니다.
export async function login(db: Db, input: unknown): Promise<AuthResult> {
  // 입력을 zod로 확인합니다. 통과하면 email과 password의 타입이 정해집니다.
  const { email, password } = validate(loginInputSchema, input);
  // 이메일은 소문자로 맞춰 찾습니다.
  const user = await loadUser(db, eq(users.email, email.toLowerCase()));
  // 계정이 없을 때와 비밀번호가 틀렸을 때 같은 문구를 보여 줍니다. 그 이메일로 가입했는지를 드러내지 않기 위해서입니다.
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError("UNAUTHORIZED", "이메일 또는 비밀번호가 맞지 않습니다.");
  }
  return issue(strip(user));
}

// 역할마다 들어갈 데모 계정입니다.
const demoAccountOf: Record<Role, string> = {
  learner: seedAccounts.learner.email,
  company: seedAccounts.company.email,
  admin: seedAccounts.admin.email,
};

// 공개 데모의 "둘러보기" 버튼이 부릅니다. 비밀번호 없이 들어가는 길이라, 데모 모드가 아니면 반드시 막습니다.
export async function demoLogin(db: Db, role: unknown): Promise<AuthResult> {
  if (!isDemoMode())
    throw new AppError("FORBIDDEN", "데모 모드에서만 둘러보기로 들어갈 수 있습니다.");
  // 역할 값도 밖에서 온 값이므로 확인합니다.
  const parsed = validate(roleSchema, role);
  const user = await loadUser(db, eq(users.email, demoAccountOf[parsed]));
  if (!user)
    throw new AppError("NOT_FOUND", "데모 계정을 찾지 못했습니다. 데모 데이터를 초기화해 주세요.");
  return issue(strip(user));
}

// 토큰으로 사용자를 찾습니다. 토큰이 없거나 틀리거나 만료됐으면 null입니다(오류를 던지지 않습니다).
export async function actorFromToken(
  db: Db,
  token: string | null | undefined,
): Promise<SessionUser | null> {
  if (!token) return null;
  // try 밖에서 쓰려고 먼저 선언합니다.
  let sub: string;
  try {
    sub = verifyToken(token).sub;
  } catch {
    return null;
  }
  // 토큰은 맞아도 계정이 지워졌을 수 있으므로 DB에서 다시 확인합니다.
  const user = await loadUser(db, eq(users.id, sub));
  return user ? strip(user) : null;
}

// 권한을 확인합니다. 로그인하지 않았으면 401, 역할이 맞지 않으면 403 오류를 던집니다.
// roles를 주지 않으면 "로그인만 했으면 통과"입니다. ...roles는 인자를 몇 개든 받는 문법입니다.
export function requireActor(actor: SessionUser | null, ...roles: Role[]): SessionUser {
  if (!actor) throw new AppError("UNAUTHORIZED", "로그인이 필요합니다.");
  if (roles.length > 0 && !roles.includes(actor.role)) {
    throw new AppError("FORBIDDEN", "이 기능을 쓸 권한이 없습니다.");
  }
  // 통과하면 null이 아닌 사용자를 돌려줍니다. 부르는 쪽은 이 값을 믿고 씁니다.
  return actor;
}
