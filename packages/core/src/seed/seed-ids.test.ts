import { asc } from "drizzle-orm";
import { createMemoryDb, type DbHandle } from "../db/client";
import { assessments, attempts, companies, problems, users } from "../db/schema";
import { createLocalGateway } from "../gateway";
import { SEED_PASSWORD, seedAccounts } from "./index";

// 서버리스 인스턴스마다 메모리 DB를 따로 시드하므로, 같은 시드는 어느 인스턴스에서나 같은 id를 가져야
// 한 인스턴스에서 받은 로그인 토큰과 화면 주소가 다른 인스턴스에서도 통한다.
let first: DbHandle;
let second: DbHandle;

beforeAll(async () => {
  first = await createMemoryDb();
  second = await createMemoryDb();
});

afterAll(async () => {
  await first.close();
  await second.close();
});

async function ids(handle: DbHandle) {
  const { db } = handle;
  return {
    companies: (
      await db
        .select({ id: companies.id, key: companies.name })
        .from(companies)
        .orderBy(asc(companies.name))
    ).map((r) => `${r.key}:${r.id}`),
    users: (
      await db.select({ id: users.id, key: users.email }).from(users).orderBy(asc(users.email))
    ).map((r) => `${r.key}:${r.id}`),
    problems: (
      await db
        .select({ id: problems.id, key: problems.slug })
        .from(problems)
        .orderBy(asc(problems.slug))
    ).map((r) => `${r.key}:${r.id}`),
    assessments: (
      await db
        .select({ id: assessments.id, key: assessments.inviteCode })
        .from(assessments)
        .orderBy(asc(assessments.inviteCode))
    ).map((r) => `${r.key}:${r.id}`),
    attempts: (
      await db
        .select({ id: attempts.id, key: attempts.userId })
        .from(attempts)
        .orderBy(asc(attempts.userId))
    ).map((r) => `${r.key}:${r.id}`),
  };
}

describe("시드 id", () => {
  it("메모리 DB를 따로 시드해도 회사·사용자·문제·코딩 테스트·응시의 id가 같다", async () => {
    expect(await ids(second)).toEqual(await ids(first));
  });

  it("한 인스턴스에서 받은 로그인 토큰을 다른 인스턴스가 같은 사용자로 알아본다", async () => {
    const a = createLocalGateway(async () => first.db);
    const b = createLocalGateway(async () => second.db);
    for (const account of Object.values(seedAccounts)) {
      const { token } = await a.login({ email: account.email, password: SEED_PASSWORD });
      expect(await b.me(token)).toMatchObject({ email: account.email });
    }
  });
});
