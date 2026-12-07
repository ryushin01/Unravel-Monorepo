// @unravel/core의 공개 목록입니다. 두 앱과 API는 이 파일로만 가져옵니다.
export { hashPassword, verifyPassword } from "./auth/password";
export { isDemoMode, signToken, TOKEN_MAX_AGE_SECONDS, verifyToken } from "./auth/token";
export {
  connectWithFallback,
  createMemoryDb,
  createPostgresDb,
  DB_CONNECT_TIMEOUT_MS,
  type Db,
  type DbHandle,
  getDb,
  resetMemoryDb,
} from "./db/client";
// `export * as 이름`은 한 파일의 내보내기를 하나의 묶음으로 내보냅니다. schema.users처럼 씁니다.
export * as schema from "./db/schema";
export { type AppGateway, gatewayFromEnv } from "./env-gateway";
export {
  type ActionResult,
  AppError,
  type AppErrorCode,
  fieldErrorsOf,
  httpStatusOf,
  isAppError,
  runAction,
  validate,
} from "./errors";
export { createLocalGateway, type Gateway } from "./gateway";
export { createResilientGateway, type ResilientGateway } from "./resilient-gateway";
export {
  DEMO_INVITE_CODE,
  draftProblem,
  SEED_PASSWORD,
  seedAccounts,
  seedDatabase,
  seedProblems,
} from "./seed";
// 서비스는 묶음으로 내보냅니다. problems.getProblem(...)처럼 씁니다.
export * as admin from "./services/admin";
export * as assessments from "./services/assessments";
export * as auth from "./services/auth";
export * as problems from "./services/problems";
export * as submissions from "./services/submissions";
