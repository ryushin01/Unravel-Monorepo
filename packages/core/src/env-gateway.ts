// 환경 변수를 보고 "데이터를 어디서 읽을지"를 고르는 파일입니다. 두 Next.js 앱의 api()가 이 함수를 부릅니다.
import { getDb } from "./db/client";
import { createLocalGateway, type Gateway } from "./gateway";
import { createHttpGateway } from "./http-gateway";
import { createResilientGateway } from "./resilient-gateway";

// 고른 창구와 그 정보입니다.
export type AppGateway = {
  gateway: Gateway;
  // 원래 데이터 원본(NestJS API·PostgreSQL)에 닿지 않아 메모리 시드로 답하는 중인지입니다.
  isFallback: () => Promise<boolean>;
  mode: "api" | "database" | "memory";
};

// 전역에 창구를 걸어 둘 자리의 타입입니다(개발 서버가 모듈을 다시 불러와도 하나만 씁니다).
declare global {
  var __unravelGateway: AppGateway | undefined;
}

// 환경 변수로 데이터 창구를 고릅니다.
// - API_URL이 있으면 NestJS API를 부릅니다. 3초 안에 답이 없으면 메모리 PGlite로 대신합니다.
// - DATABASE_URL이 있으면 같은 프로세스에서 PostgreSQL을 씁니다. 닿지 않으면 메모리 PGlite로 대신합니다.
// - 둘 다 없으면 메모리 PGlite(시드)를 씁니다. 개발과 공개 데모의 기본값입니다.
export function gatewayFromEnv(
  // 테스트에서 값을 바꿔 넣을 수 있게 인자로 받고, 기본값은 실제 환경 변수입니다.
  env: { API_URL?: string; DATABASE_URL?: string } = {
    API_URL: process.env.API_URL,
    DATABASE_URL: process.env.DATABASE_URL,
  },
): AppGateway {
  // 이미 만든 것이 있으면 그대로 씁니다.
  if (globalThis.__unravelGateway) return globalThis.__unravelGateway;
  // 같은 프로세스에서 서비스를 바로 부르는 창구입니다. 대신하는 창구로도 씁니다.
  const local = createLocalGateway(async () => (await getDb(env.DATABASE_URL)).db);
  let app: AppGateway;
  if (env.API_URL) {
    // API가 끊기면 로컬 창구로 대신하도록 둘을 엮습니다.
    const resilient = createResilientGateway(createHttpGateway(env.API_URL), local, {
      onFallback: (error) =>
        console.warn(
          `[unravel] API에 닿지 않아 메모리 데이터로 대신합니다: ${error instanceof Error ? error.message : String(error)}`,
        ),
    });
    app = { gateway: resilient, isFallback: async () => resilient.isFallback(), mode: "api" };
  } else {
    // API 없이 서비스를 바로 부르는 경우입니다.
    app = {
      gateway: local,
      // DB 연결이 메모리로 대신했는지는 연결 정보(fallback)에서 읽습니다.
      isFallback: async () => (env.DATABASE_URL ? (await getDb(env.DATABASE_URL)).fallback : false),
      mode: env.DATABASE_URL ? "database" : "memory",
    };
  }
  globalThis.__unravelGateway = app;
  return app;
}
