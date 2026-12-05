import * as passwordDemo from "./auth/password.demo";
import * as tokenDemo from "./auth/token.demo";
import * as clientDemo from "./db/client.demo";
import { users } from "./db/schema";
import { seedId } from "./seed/ids";
import { seedId as seedIdDemo } from "./seed/ids.demo";

// 정적 데모(브라우저) 빌드에서 원래 모듈 대신 쓰는 *.demo.ts가 같은 약속을 지키는지 확인한다.
// 브라우저 전용 길(IndexedDB·WASM 내려받기)은 정적 데모 E2E(apps/web/e2e-static)가 확인한다.

const ID = "00000000-0000-4000-8000-000000000001";

describe("seed/ids.demo", () => {
  it("node:crypto 판과 같은 id를 만든다(서버와 정적 데모의 시드 주소가 같음)", () => {
    for (const name of ["company:별빛랩", "user:learner@unravel.dev", "problem:two-sum"]) {
      expect(seedIdDemo(name)).toBe(seedId(name));
    }
  });
});

describe("auth/password.demo", () => {
  it("만든 해시로 같은 비밀번호만 맞다고 본다", async () => {
    const stored = await passwordDemo.hashPassword("unravel1234");
    expect(stored.startsWith("sha256$")).toBe(true);
    await expect(passwordDemo.verifyPassword("unravel1234", stored)).resolves.toBe(true);
    await expect(passwordDemo.verifyPassword("wrong", stored)).resolves.toBe(false);
    await expect(passwordDemo.verifyPassword("unravel1234", "scrypt$a$b")).resolves.toBe(false);
  });
});

describe("auth/token.demo", () => {
  it("서명 없는 데모 토큰을 만들고 다시 읽는다", () => {
    const token = tokenDemo.signToken({ sub: ID, role: "learner" });
    expect(tokenDemo.verifyToken(token)).toEqual({ sub: ID, role: "learner" });
  });

  it("형식이 다르거나 만료된 토큰은 로그인 만료 오류로 거절한다", () => {
    expect(() => tokenDemo.verifyToken("nope")).toThrow("로그인이 만료되었습니다");
    const expired = `demo.${Buffer.from(JSON.stringify({ sub: ID, role: "learner", exp: 1 })).toString("base64url")}`;
    expect(() => tokenDemo.verifyToken(expired)).toThrow("로그인이 만료되었습니다");
  });

  it("데모 모드는 NEXT_PUBLIC_DEMO로만 켠다", () => {
    const before = process.env.NEXT_PUBLIC_DEMO;
    process.env.NEXT_PUBLIC_DEMO = "1";
    expect(tokenDemo.isDemoMode()).toBe(true);
    process.env.NEXT_PUBLIC_DEMO = before;
  });
});

describe("db/client.demo(빌드 중 Node 길)", () => {
  it("시드를 넣은 DB 하나를 같이 쓰고, 초기화하면 시드 상태로 돌아간다", async () => {
    const handle = await clientDemo.getDb();
    expect(await clientDemo.createMemoryDb()).toBe(handle);
    expect(await clientDemo.connectWithFallback("postgres://x")).toBe(handle);
    const before = await handle.db.select().from(users);
    expect(before.length).toBeGreaterThan(0);

    await handle.db.delete(users);
    expect(await handle.db.select().from(users)).toHaveLength(0);
    await expect(clientDemo.resetMemoryDb()).resolves.toBe(true);
    expect(await handle.db.select().from(users)).toHaveLength(before.length);
    await handle.close();
  }, 60_000);

  it("PostgreSQL 연결은 만들지 않는다", () => {
    expect(() => clientDemo.createPostgresDb("postgres://x")).toThrow("PostgreSQL");
  });
});
