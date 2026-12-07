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

// public 스키마를 비우고 마이그레이션(표 만들기)과 시드(처음 데이터)를 다시 넣습니다.
async function migrateAndSeed({ client, db }: Opened) {
  await client.exec("drop schema if exists public cascade; create schema public;");
  for (const migration of migrations) {
    // drizzle이 넣는 구분 표시(--> statement-breakpoint)를 지우고 SQL을 실행합니다.
    await client.exec(migration.sql.replaceAll("--> statement-breakpoint", ""));
  }
  await seedDatabase(db);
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
  // users 표가 있는지 확인합니다. 없으면 처음 연 것이므로 표를 만들고 시드를 넣습니다.
  const { rows } = await client.query<{ ready: string | null }>(
    "select to_regclass('public.users')::text as ready",
  );
  if (!rows[0]?.ready) await migrateAndSeed(opened);
  return opened;
}

// 열린 DB를 한 번만 만들어 다시 씁니다. Promise를 저장해 두면 동시에 여러 번 불러도 한 번만 엽니다.
let current: Promise<Opened> | undefined;

// 브라우저 탭 하나에 DB 하나입니다. 인자는 서버 쪽과 모양을 맞추려고 받지만 쓰지 않습니다(_).
export function getDb(_url?: string): Promise<DbHandle> {
  current ??= open();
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
  current ??= open();
  await migrateAndSeed(await current);
  return true;
}
