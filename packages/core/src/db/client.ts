import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { seedDatabase } from "../seed";
import { migrations } from "./migrations.generated";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

export type DbHandle = {
  db: Db;
  kind: "postgres" | "pglite";
  /** PostgreSQL에 닿지 않아 메모리 PGlite로 대신하는 중인지 */
  fallback: boolean;
  close: () => Promise<void>;
};

/** PostgreSQL 연결 확인 시간 제한 */
export const DB_CONNECT_TIMEOUT_MS = 3_000;

/** 메모리 PGlite를 만들고 마이그레이션과 시드를 넣는다. 개발·테스트·공개 데모에서 쓴다. */
export async function createMemoryDb({ seed = true }: { seed?: boolean } = {}): Promise<DbHandle> {
  const client = new PGlite();
  for (const migration of migrations) {
    await client.exec(migration.sql.replaceAll("--> statement-breakpoint", ""));
  }
  const db = drizzlePglite(client, { schema });
  if (seed) await seedDatabase(db);
  return { db, kind: "pglite", fallback: false, close: () => client.close() };
}

export function createPostgresDb(url: string): DbHandle {
  const client = postgres(url, {
    max: 5,
    prepare: false,
    connect_timeout: DB_CONNECT_TIMEOUT_MS / 1000,
  });
  return {
    db: drizzlePostgres(client, { schema }),
    kind: "postgres",
    fallback: false,
    close: () => client.end({ timeout: 1 }),
  };
}

/**
 * PostgreSQL에 짧은 시간 안에 닿는지 확인하고, 닿지 않으면(네트워크 끊김, 잘못된 주소, 시간 초과)
 * 시드를 넣은 메모리 PGlite로 대신한다. 화면은 fallback 표시를 보고 안내를 띄운다.
 */
export async function connectWithFallback(
  url: string,
  timeoutMs = DB_CONNECT_TIMEOUT_MS,
): Promise<DbHandle> {
  const handle = createPostgresDb(url);
  try {
    await Promise.race([
      handle.db.execute(sql`select 1`),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
    ]);
    return handle;
  } catch (error) {
    console.warn(
      `[unravel] PostgreSQL에 닿지 않아 메모리 PGlite로 대신합니다: ${error instanceof Error ? error.message : String(error)}`,
    );
    void handle.close().catch(() => {});
    return { ...(await createMemoryDb()), fallback: true };
  }
}

declare global {
  // 개발 서버의 모듈 다시 불러오기에도 연결 하나를 유지한다.
  var __unravelDb: Promise<DbHandle> | undefined;
}

const holder = globalThis;

/**
 * 프로세스 하나에 DB 연결 하나. DATABASE_URL이 있으면 PostgreSQL, 없으면 메모리 PGlite(시드 포함)를 쓴다.
 * 메모리 DB는 서버가 다시 시작되면 시드 상태로 돌아간다.
 */
export function getDb(url = process.env.DATABASE_URL): Promise<DbHandle> {
  holder.__unravelDb ??= url ? connectWithFallback(url) : createMemoryDb();
  return holder.__unravelDb;
}

/** 메모리 DB를 시드 상태로 되돌린다(데모 초기화). PostgreSQL에는 하지 않는다. */
export async function resetMemoryDb(): Promise<boolean> {
  const current = holder.__unravelDb ? await holder.__unravelDb : null;
  if (current && current.kind !== "pglite") return false;
  const wasFallback = current?.fallback ?? false;
  const next = createMemoryDb().then((handle) => ({ ...handle, fallback: wasFallback }));
  holder.__unravelDb = next;
  await next;
  await current?.close();
  return true;
}
