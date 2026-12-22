// NestJS 앱을 만드는 파일입니다. 컨트롤러(주소별 처리 함수 묶음)와 공통 부품(DB, 사용자 확인, 오류 응답)을 한데 엮습니다.
// NestJS의 데코레이터(@Controller 등)가 동작하려면 이 가져오기가 가장 먼저 와야 합니다.
import "reflect-metadata";
import { type INestApplication, Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, NestFactory } from "@nestjs/core";
import { ExpressAdapter } from "@nestjs/platform-express";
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

// dbFactory는 DB 연결을 돌려주는 함수입니다. 테스트는 메모리 DB를 넣고, 운영은 기본값(DATABASE_URL, 닿지 않으면 메모리 PGlite)을 씁니다.
// 이렇게 밖에서 넣어 주는 방식(의존성 주입) 덕분에 테스트가 진짜 DB 없이도 돌아갑니다.
export async function createApp(
  dbFactory: () => Promise<Db> = async () => (await getDb()).db,
): Promise<INestApplication> {
  // 컨트롤러들이 받아 쓸 "DB 꺼내는 창구"입니다.
  const provider: DbProvider = { get: dbFactory };

  // @Module은 "이 앱에 어떤 컨트롤러와 부품이 있는지"를 적는 NestJS의 설정입니다.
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
      // DB라는 이름표(토큰)로 창구를 등록합니다. 컨트롤러는 @Inject(DB)로 받습니다.
      { provide: APP_GUARD, useFactory: (db: DbProvider) => new ActorGuard(db), inject: [DB] },
      // APP_GUARD는 모든 요청 앞에서 실행됩니다. 여기서는 토큰을 읽어 "누가 보낸 요청인지"를 붙입니다.
      { provide: APP_FILTER, useClass: AppErrorFilter },
      // APP_FILTER는 처리 중에 난 오류를 정해진 모양의 응답으로 바꿉니다.
    ],
  })
  // 위 설정을 붙인 빈 클래스입니다. NestJS는 이 클래스를 보고 앱을 조립합니다.
  class AppModule {}

  // 앱을 만듭니다. 로그는 오류와 경고만 남깁니다.
  // HTTP 어댑터(Express)를 직접 넘깁니다. NestJS 12.7부터 기본 어댑터를 동적 import()로 찾는데,
  // 이 방식은 Jest 안에서 실패하고 esbuild 한 파일 묶음에도 들어가지 않을 수 있어 정적 가져오기로 고정합니다.
  const app = await NestFactory.create(AppModule, new ExpressAdapter(), {
    logger: ["error", "warn"],
  });
  // 다른 출처(유저 웹·백오피스 주소)에서 오는 브라우저 요청을 허용할 목록입니다. 환경 변수에 쉼표로 적습니다.
  const origins = (process.env.CORS_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  // 목록이 비어 있으면 CORS를 꺼서 어떤 다른 출처도 허용하지 않습니다.
  app.enableCors({ origin: origins.length ? origins : false });
  // "X-Powered-By: Express" 헤더를 끕니다. 어떤 서버인지 굳이 알리지 않습니다.
  app.getHttpAdapter().getInstance().disable("x-powered-by");
  // 포트는 부르는 쪽(main.ts·테스트)이 엽니다.
  return app;
}
