import { getDb } from "./db/client";
import { createLocalGateway, type Gateway } from "./gateway";
import { createHttpGateway } from "./http-gateway";
import { createResilientGateway } from "./resilient-gateway";

export type AppGateway = {
  gateway: Gateway;
  /** 원래 데이터 원본(NestJS API·PostgreSQL)에 닿지 않아 메모리 시드로 답하는 중인지 */
  isFallback: () => Promise<boolean>;
  mode: "api" | "database" | "memory";
};

declare global {
  var __unravelGateway: AppGateway | undefined;
}

/**
 * 환경 변수로 데이터 창구를 고른다.
 * - API_URL: NestJS API. 닿지 않으면(3초) 메모리 PGlite로 대신한다.
 * - DATABASE_URL: 같은 프로세스에서 PostgreSQL. 닿지 않으면 메모리 PGlite로 대신한다.
 * - 둘 다 없음: 메모리 PGlite(시드). 개발·공개 데모 기본값.
 */
export function gatewayFromEnv(
  env: { API_URL?: string; DATABASE_URL?: string } = {
    API_URL: process.env.API_URL,
    DATABASE_URL: process.env.DATABASE_URL,
  },
): AppGateway {
  if (globalThis.__unravelGateway) return globalThis.__unravelGateway;
  const local = createLocalGateway(async () => (await getDb(env.DATABASE_URL)).db);
  let app: AppGateway;
  if (env.API_URL) {
    const resilient = createResilientGateway(createHttpGateway(env.API_URL), local, {
      onFallback: (error) =>
        console.warn(
          `[unravel] API에 닿지 않아 메모리 데이터로 대신합니다: ${error instanceof Error ? error.message : String(error)}`,
        ),
    });
    app = { gateway: resilient, isFallback: async () => resilient.isFallback(), mode: "api" };
  } else {
    app = {
      gateway: local,
      isFallback: async () => (env.DATABASE_URL ? (await getDb(env.DATABASE_URL)).fallback : false),
      mode: env.DATABASE_URL ? "database" : "memory",
    };
  }
  globalThis.__unravelGateway = app;
  return app;
}
