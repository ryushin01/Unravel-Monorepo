// 정적 데모의 브라우저 DB가 "예전 판으로 만든 DB"를 새 판으로 맞추는지 봅니다.
// 브라우저의 IndexedDB 대신 메모리 PGlite에 예전 상태를 만들어 두고 다시 여는 상황을 흉내 냅니다.
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { seedDatabase } from "../seed";
import { prepareDemoDb } from "./client.demo";
import { migrations } from "./migrations.generated";
import * as schema from "./schema";

// 다음 판에서 더해질 마이그레이션을 흉내 냅니다.
const next = {
  name: "9999_next.sql",
  sql: `ALTER TABLE "users" ADD COLUMN "nickname" text;--> statement-breakpoint\nCREATE TABLE "badges" ("id" integer);`,
};
// 이미 있는 자료 때문에 적용할 수 없는 마이그레이션입니다(빈 DB에서는 됨).
const impossible = {
  name: "9999_impossible.sql",
  sql: `DO $$ BEGIN IF EXISTS (SELECT 1 FROM "users") THEN RAISE EXCEPTION '자료가 있음'; END IF; END $$;`,
};

let client: PGlite;
const open = (list = migrations) => prepareDemoDb(client, drizzle(client, { schema }), list);
const rows = async (query: string) => (await client.query(query)).rows;
// 방문자가 데모에서 바꾼 내용입니다.
const rename = () => client.exec(`update users set name = '바꾼 이름' where name = '한결'`);
const renamed = async () =>
  (await rows(`select 1 from users where name = '바꾼 이름'`)).length === 1;

// 판을 기록하지 않던 때(1.12.3까지)의 코드가 만든 DB입니다.
async function openedBefore() {
  for (const { sql } of migrations) {
    await client.exec(sql.replaceAll("--> statement-breakpoint", ""));
  }
  await seedDatabase(drizzle(client, { schema }));
}

beforeEach(() => {
  client = new PGlite();
});
afterEach(() => client.close());

describe("정적 데모 DB 열기", () => {
  it("예전 판으로 연 브라우저는 남은 마이그레이션만 적용하고 바꾼 내용을 지킨다", async () => {
    await openedBefore();
    await rename();
    await expect(open([...migrations, next])).resolves.toBe(false);
    expect(await rows(`select nickname from users limit 1`)).toEqual([{ nickname: null }]);
    expect(await rows(`select * from badges`)).toEqual([]);
    expect(await renamed()).toBe(true);
  });

  it("새 판에서 처음 만든 DB도 그다음 판을 이어받고, 같은 판으로 다시 열면 그대로다", async () => {
    await expect(open()).resolves.toBe(false);
    await rename();
    await expect(open()).resolves.toBe(false);
    await expect(open([...migrations, next])).resolves.toBe(false);
    await expect(open([...migrations, next])).resolves.toBe(false);
    expect(await rows(`select * from badges`)).toEqual([]);
    expect(await renamed()).toBe(true);
  });

  it("적용할 수 없는 마이그레이션이면 처음 상태로 다시 만들고 알린다", async () => {
    await openedBefore();
    await rename();
    await expect(open([...migrations, impossible])).resolves.toBe(true);
    expect(await renamed()).toBe(false);
    expect(await rows(`select 1 from users where name = '한결'`)).toHaveLength(1);
  });

  it("더 새로운 판으로 연 DB를 되돌린 판이 만나면 처음 상태로 다시 만들고 알린다", async () => {
    await open([...migrations, next]);
    await expect(open()).resolves.toBe(true);
    expect(await rows(`select to_regclass('public.badges')::text as t`)).toEqual([{ t: null }]);
  });

  it("만들다 만 DB는 처음부터 다시 만든다", async () => {
    await open();
    await client.exec(`delete from demo_migrations; delete from notes;`);
    await expect(open()).resolves.toBe(false);
    expect(await rows(`select 1 from notes`)).toHaveLength(1);
  });
});
