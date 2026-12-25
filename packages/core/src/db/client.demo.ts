// 정적 데모(브라우저) 빌드에서 client.ts 대신 연결되는 파일입니다.
// 서버 대신 방문자 브라우저 안의 PGlite(WebAssembly로 만든 PostgreSQL, IndexedDB에 저장)를 씁니다. PostgreSQL 연결(postgres.js)은 싣지 않습니다.
// 빌드 중(Node에서 사이트맵·피드를 만들 때)에는 메모리 PGlite에 시드를 넣어 씁니다.
// PGlite의 WASM·데이터 파일은 빌드할 때 public/pglite/로 복사합니다(scripts/copy-pglite.mjs).
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { seedDatabase } from "../seed";
import { migrations } from "./migrations.generated";
import * as schema from "./schema";

// 서비스가 쓰는 DB 타입입니다. PostgreSQL이든 PGlite든 같은 타입이라 서비스 코드는 구별하지 않습니다.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// DB 연결과 그 정보입니다. 모양은 서버 쪽(client.ts)과 같습니다.
export type DbHandle = {
  db: Db;
  kind: "postgres" | "pglite";
  // 정적 데모에서는 "이 브라우저에 있던 자료를 새 판에 맞추지 못해 처음 상태로 다시 만들었는지"입니다. 화면이 이 값을 보고 안내를 띄웁니다.
  fallback: boolean;
  close: () => Promise<void>;
};

// 서버 쪽과 같은 이름을 내보내기 위해 둡니다.
export const DB_CONNECT_TIMEOUT_MS = 3_000;

// 브라우저의 IndexedDB에 저장할 자리입니다. IndexedDB는 출처(주소)마다 따로라서, 유저 웹과 백오피스의 데이터는 서로 섞이지 않습니다.
const DATA_DIR = "idb://unravel-demo";

// PGlite에 필요한 파일 셋을 동시에 내려받습니다. compileStreaming은 내려받으면서 바로 WebAssembly로 컴파일합니다.
// 브라우저에서만 도는 길이라 단위 테스트의 커버리지에서 빼고(v8 ignore), 정적 데모 E2E가 확인합니다.
/* v8 ignore start -- 브라우저에서만 도는 길(WASM 내려받기)이라 정적 데모 E2E가 확인한다. */
async function loadAssets() {
  const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([
    WebAssembly.compileStreaming(fetch("/pglite/pglite.wasm")),
    WebAssembly.compileStreaming(fetch("/pglite/initdb.wasm")),
    fetch("/pglite/pglite.data").then((response) => response.blob()),
  ]);
  return { pgliteWasmModule, initdbWasmModule, fsBundle };
}
/* v8 ignore stop */

// 열린 DB와 PGlite 클라이언트를 함께 든 타입입니다.
type Opened = DbHandle & { client: PGlite };

// 어느 마이그레이션까지 적용했는지 적어 두는 표입니다. DB 안에 두어, 자료와 기록이 늘 함께 저장되고 함께 지워집니다.
const CREATE_LOG = "create table demo_migrations (name text primary key)";

// 이 표가 없던 때(1.12.3까지)에 만든 DB에 적용돼 있는 마이그레이션입니다. 공개 데모는 이 둘이 모두 있을 때 시작했습니다.
const BEFORE_LOG = ["0000_init.sql", "0001_levels_limits_editorial.sql"];

// 마이그레이션 하나를 적용하고 이름을 적습니다. 트랜잭션이라 중간에 실패하면 둘 다 없던 일이 됩니다.
async function applyMigration(client: PGlite, { name, sql }: (typeof migrations)[number]) {
  await client.transaction(async (tx) => {
    // drizzle이 넣는 구분 표시(--> statement-breakpoint)를 지우고 SQL을 실행합니다.
    await tx.exec(sql.replaceAll("--> statement-breakpoint", ""));
    await tx.query("insert into demo_migrations (name) values ($1)", [name]);
  });
}

// public 스키마를 비우고 마이그레이션(표 만들기)과 시드(처음 데이터)를 다시 넣습니다.
async function migrateAndSeed(client: PGlite, db: Db, list = migrations) {
  await client.exec("drop schema if exists public cascade; create schema public;");
  await client.exec(CREATE_LOG);
  for (const migration of list) await applyMigration(client, migration);
  await seedDatabase(db);
  // 시드까지 다 넣었다는 표시입니다. 없으면 만들다 만 DB이므로 다음에 열 때 처음부터 다시 만듭니다.
  await client.exec("insert into demo_migrations (name) values ('seeded')");
}

// 이 DB에 적용된 이름들을 읽습니다. 처음 여는 DB이거나 만들다 만 DB면 null입니다.
async function readApplied(client: PGlite): Promise<Set<string> | null> {
  const { rows } = await client.query<{ log: string | null; users: string | null }>(
    "select to_regclass('public.demo_migrations')::text as log, to_regclass('public.users')::text as users",
  );
  if (!rows[0]?.log) {
    if (!rows[0]?.users) return null;
    // 기록 없이 만든 예전 DB입니다. 지금부터 기록을 남기도록 표를 만들고 이미 적용된 것을 적습니다.
    const names = [...BEFORE_LOG, "seeded"].map((name) => `('${name}')`).join(", ");
    await client.exec(`begin; ${CREATE_LOG}; insert into demo_migrations values ${names}; commit;`);
  }
  const log = await client.query<{ name: string }>("select name from demo_migrations");
  const applied = new Set(log.rows.map((row) => row.name));
  return applied.delete("seeded") ? applied : null;
}

// 브라우저에 있던 DB를 지금 판에 맞춥니다. 남은 마이그레이션만 적용해 방문자가 바꾼 내용을 지킵니다.
// 맞출 수 없으면 처음 상태로 다시 만들고 true를 돌려줍니다(방문자가 바꾼 내용이 지워졌다는 뜻).
export async function prepareDemoDb(client: PGlite, db: Db, list = migrations): Promise<boolean> {
  const applied = await readApplied(client);
  if (!applied) {
    await migrateAndSeed(client, db, list);
    return false;
  }
  try {
    // 배포를 되돌리면 브라우저의 DB가 코드보다 새 판일 수 있습니다. 거꾸로 돌리는 마이그레이션은 없습니다.
    const known = new Set(list.map((migration) => migration.name));
    if ([...applied].some((name) => !known.has(name))) throw new Error("코드보다 새 판의 DB");
    for (const migration of list) {
      if (!applied.has(migration.name)) await applyMigration(client, migration);
    }
    return false;
  } catch (error) {
    console.warn("[unravel] 데모 DB를 새 판에 맞추지 못해 처음 상태로 다시 만듭니다.", error);
    await migrateAndSeed(client, db, list);
    return true;
  }
}

// 탭 여러 개가 같은 IndexedDB를 동시에 만들거나 고치지 않게 한 탭씩 차례로 합니다. 뒤에 온 탭은 앞 탭이 저장을 마친 DB를 읽습니다.
function oneTabAtATime<T>(work: () => Promise<T>): Promise<T> {
  // 빌드 중(Node)이거나 Web Locks가 없는 브라우저면 바로 합니다.
  if (typeof window === "undefined" || !("locks" in navigator)) return work();
  return navigator.locks.request(DATA_DIR, work);
}

// DB를 엽니다.
async function open(): Promise<Opened> {
  // 브라우저가 아니면(빌드 중) 메모리에, 브라우저면 IndexedDB에 엽니다.
  const client =
    typeof window === "undefined"
      ? await PGlite.create()
      : await PGlite.create(DATA_DIR, await loadAssets());
  const opened: Opened = {
    client,
    db: drizzlePglite(client, { schema }),
    kind: "pglite",
    fallback: false,
    close: () => client.close(),
  };
  opened.fallback = await prepareDemoDb(client, opened.db);
  return opened;
}

// 열린 DB를 한 번만 만들어 다시 씁니다. Promise를 저장해 두면 동시에 여러 번 불러도 한 번만 엽니다.
let current: Promise<Opened> | undefined;

// 브라우저 탭 하나에 DB 하나입니다. 인자는 서버 쪽과 모양을 맞추려고 받지만 쓰지 않습니다(_).
export function getDb(_url?: string): Promise<DbHandle> {
  current ??= oneTabAtATime(open);
  return current;
}

// 아래 셋은 서버 쪽과 같은 이름을 내보내기 위한 자리입니다. 정적 데모에서는 모두 같은 브라우저 DB를 가리킵니다.
export function createMemoryDb(): Promise<DbHandle> {
  return getDb();
}

export function connectWithFallback(_url?: string): Promise<DbHandle> {
  return getDb();
}

export function createPostgresDb(_url: string): DbHandle {
  throw new Error("정적 데모에서는 PostgreSQL에 연결하지 않습니다.");
}

// 데모 데이터 초기화입니다. 같은 IndexedDB 안의 스키마를 비우고 시드 상태로 되돌립니다.
export async function resetMemoryDb(): Promise<boolean> {
  current ??= oneTabAtATime(open);
  const { client, db } = await current;
  await oneTabAtATime(() => migrateAndSeed(client, db));
  return true;
}
