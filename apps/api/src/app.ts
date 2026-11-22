import "reflect-metadata";
import { type INestApplication, Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, NestFactory } from "@nestjs/core";
import { type Db, getDb } from "@unravel/core";
import {
  AdminController,
  AssessmentsController,
  AttemptsController,
  AuthController,
  HealthController,
  MeController,
  ProblemsController,
  SubmissionsController,
} from "./controllers";
import { ActorGuard, AppErrorFilter, DB, type DbProvider } from "./shared";

/** dbFactory: 테스트는 메모리 DB를 넣고, 운영은 DATABASE_URL(닿지 않으면 메모리 PGlite)을 쓴다. */
export async function createApp(
  dbFactory: () => Promise<Db> = async () => (await getDb()).db,
): Promise<INestApplication> {
  const provider: DbProvider = { get: dbFactory };

  @Module({
    controllers: [
      HealthController,
      AuthController,
      ProblemsController,
      MeController,
      SubmissionsController,
      AssessmentsController,
      AttemptsController,
      AdminController,
    ],
    providers: [
      { provide: DB, useValue: provider },
      { provide: APP_GUARD, useFactory: (db: DbProvider) => new ActorGuard(db), inject: [DB] },
      { provide: APP_FILTER, useClass: AppErrorFilter },
    ],
  })
  class AppModule {}

  const app = await NestFactory.create(AppModule, { logger: ["error", "warn"] });
  const origins = (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  app.enableCors({ origin: origins.length ? origins : false });
  app.getHttpAdapter().getInstance().disable("x-powered-by");
  return app;
}
