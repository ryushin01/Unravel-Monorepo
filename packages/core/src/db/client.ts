// DB 연결을 만드는 파일입니다(서버 전용). PostgreSQL 또는 메모리 PGlite(WebAssembly로 만든 PostgreSQL)를 엽니다.
// .env 없이도 모든 화면이 뜨도록, DATABASE_URL이 없거나 닿지 않으면 시드를 넣은 메모리 PGlite로 대신합니다.
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { seedDatabase } from "../seed";
import { migrations } from "./migrations.generated";
import * as schema from "./schema";

// 서비스가 쓰는 DB 타입입니다. PostgreSQL이든 PGlite든 같은 타입이라 서비스 코드는 구별하지 않습니다.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

// DB 연결과 그 정보입니다.
export type DbHandle = {
  db: Db;
  kind: "postgres" | "pglite";
  // PostgreSQL에 닿지 않아 메모리 PGlite로 대신하는 중인지입니다. 화면이 이 값을 보고 안내를 띄웁니다.
  fallback: boolean;
  close: () => Promise<void>;
};

// PostgreSQL에 닿는지 확인할 때 기다리는 시간입니다(3초).
export const DB_CONNECT_TIMEOUT_MS = 3_000;

// 메모리 PGlite를 만들고 마이그레이션과 시드를 넣습니다. 개발·테스트·공개 데모에서 씁니다.
export async function createMemoryDb({ seed = true }: { seed?: boolean } = {}): Promise<DbHandle> {
  const client = new PGlite();
  // 마이그레이션(표를 만드는 SQL)을 순서대로 실행합니다.
  for (const migration of migrations) {
    await client.exec(migration.sql.replaceAll("--> statement-breakpoint", ""));
  }
  // drizzle로 감싸 타입이 있는 질의를 쓸 수 있게 합니다.
  const db = drizzlePglite(client, { schema });
  if (seed) await seedDatabase(db);
  return { db, kind: "pglite", fallback: false, close: () => client.close() };
}

// PostgreSQL 연결을 만듭니다(아직 접속하지는 않습니다. 첫 질의 때 접속합니다).
export function createPostgresDb(url: string): DbHandle {
  const client = postgres(url, {
    // 연결은 5개까지 엽니다. prepare: false는 연결을 나눠 쓰는 중계 서버(PgBouncer 등)와 함께 쓸 때 필요합니다.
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

// PostgreSQL에 짧은 시간 안에 닿는지 확인하고, 닿지 않으면(네트워크 끊김, 잘못된 주소, 시간 초과) 시드를 넣은 메모리 PGlite로 대신합니다.
export async function connectWithFallback(
  url: string,
  timeoutMs = DB_CONNECT_TIMEOUT_MS,
): Promise<DbHandle> {
  const handle = createPostgresDb(url);
  try {
    // Promise.race는 먼저 끝나는 쪽을 따릅니다. "select 1"이 제때 답하면 통과, 시간이 먼저 지나면 오류가 됩니다.
    await Promise.race([
      handle.db.execute(sql`select 1`),
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
    ]);
    return handle;
  } catch (error) {
    // 왜 대신하게 됐는지 서버 로그에 남깁니다.
    console.warn(
      `[unravel] PostgreSQL에 닿지 않아 메모리 PGlite로 대신합니다: ${error instanceof Error ? error.message : String(error)}`,
    );
    // 쓰지 않을 연결은 닫습니다. 닫다가 난 오류는 무시합니다(void는 "결과를 기다리지 않는다"는 표시).
    void handle.close().catch(() => {});
    // 메모리 DB를 만들고 "대신하는 중"이라고 표시합니다.
    return { ...(await createMemoryDb()), fallback: true };
  }
}

// 전역 객체에 연결을 걸어 둘 자리의 타입을 알려 줍니다.
// 개발 서버는 파일을 고칠 때마다 모듈을 다시 불러오는데, 전역에 두면 그래도 연결 하나를 계속 씁니다.
declare global {
  var __unravelDb: Promise<DbHandle> | undefined;
}

// 전역 객체입니다(Node와 브라우저 모두에서 globalThis).
const holder = globalThis;

// 프로세스 하나에 DB 연결 하나입니다. DATABASE_URL이 있으면 PostgreSQL, 없으면 메모리 PGlite(시드 포함)를 씁니다.
// 메모리 DB는 서버가 다시 시작되면 시드 상태로 돌아갑니다.
export function getDb(url = process.env.DATABASE_URL): Promise<DbHandle> {
  // ??= 는 "비어 있을 때만 넣기"입니다. Promise를 저장하므로 동시에 여러 요청이 와도 한 번만 연결합니다.
  holder.__unravelDb ??= url ? connectWithFallback(url) : createMemoryDb();
  return holder.__unravelDb;
}

// 메모리 DB를 시드 상태로 되돌립니다(데모 초기화). PostgreSQL에는 하지 않습니다.
export async function resetMemoryDb(): Promise<boolean> {
  const current = holder.__unravelDb ? await holder.__unravelDb : null;
  // 진짜 DB(PostgreSQL)면 아무것도 하지 않고 false를 돌려줍니다.
  if (current && current.kind !== "pglite") return false;
  // 대신하는 중이었다면 그 표시를 새 DB에도 이어 줍니다.
  const wasFallback = current?.fallback ?? false;
  const next = createMemoryDb().then((handle) => ({ ...handle, fallback: wasFallback }));
  // 새 DB로 바꿔 끼운 뒤 옛 DB를 닫습니다.
  holder.__unravelDb = next;
  await next;
  await current?.close();
  return true;
}
