// 정적 데모(브라우저) 빌드에서 client.ts 대신 쓰인다(next.config의 turbopack.resolveExtensions).
// 서버 대신 방문자 브라우저 안의 PGlite(IndexedDB에 저장)를 쓴다. PostgreSQL 연결(postgres.js)은 싣지 않는다.
// 빌드 중(Node, 사이트맵·피드를 정적으로 만들 때)에는 메모리 PGlite에 시드를 넣어 쓴다.
// PGlite의 WASM·데이터 파일은 빌드 때 public/pglite/로 복사한다(scripts/copy-pglite.mjs).
import { PGlite } from "@electric-sql/pglite";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { seedDatabase } from "../seed";
import { migrations } from "./migrations.generated";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export type DbHandle = {
  db: Db;
  kind: "postgres" | "pglite";
  fallback: boolean;
  close: () => Promise<void>;
};

export const DB_CONNECT_TIMEOUT_MS = 3_000;

/** 출처마다 따로인 IndexedDB. 유저 웹과 백오피스는 출처가 달라 데이터를 따로 둔다. */
const DATA_DIR = "idb://unravel-demo";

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

type Opened = DbHandle & { client: PGlite };

/** public 스키마를 비우고 마이그레이션과 시드를 다시 넣는다. */
async function migrateAndSeed({ client, db }: Opened) {
  await client.exec("drop schema if exists public cascade; create schema public;");
  for (const migration of migrations) {
    await client.exec(migration.sql.replaceAll("--> statement-breakpoint", ""));
  }
  await seedDatabase(db);
}

async function open(): Promise<Opened> {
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
  const { rows } = await client.query<{ ready: string | null }>(
    "select to_regclass('public.users')::text as ready",
  );
  if (!rows[0]?.ready) await migrateAndSeed(opened);
  return opened;
}

let current: Promise<Opened> | undefined;

/** 브라우저 탭 하나에 DB 하나. 처음 열면 마이그레이션과 시드를 넣고 IndexedDB에 남긴다. */
export function getDb(_url?: string): Promise<DbHandle> {
  current ??= open();
  return current;
}

export function createMemoryDb(): Promise<DbHandle> {
  return getDb();
}

export function connectWithFallback(_url?: string): Promise<DbHandle> {
  return getDb();
}

export function createPostgresDb(_url: string): DbHandle {
  throw new Error("정적 데모에서는 PostgreSQL에 연결하지 않습니다.");
}

/** 데모 데이터 초기화: 같은 IndexedDB 안의 스키마를 비우고 시드 상태로 되돌린다. */
export async function resetMemoryDb(): Promise<boolean> {
  current ??= open();
  await migrateAndSeed(await current);
  return true;
}
