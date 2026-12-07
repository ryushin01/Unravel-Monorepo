// REST API의 컨트롤러 모음입니다. 컨트롤러는 "주소와 메서드"를 "서비스 함수"에 잇는 얇은 층입니다.
// 입력 검증과 권한 확인은 여기서 하지 않고 서비스(@unravel/core)가 합니다. 웹이 서비스를 직접 부를 때와 규칙이 같아집니다.
// 컨트롤러를 고치면 `yarn workspace @unravel/api openapi`로 openapi.json과 타입을 다시 만듭니다.
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from "@nestjs/common";
import { ApiBody, ApiParam, ApiQuery } from "@nestjs/swagger";
import { admin, assessments, auth, problems, submissions } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { anyBody, fieldBody, optionalQuery } from "./openapi";
import { Actor, DB, type DbProvider } from "./shared";

// 요청을 보낸 사용자입니다. 로그인하지 않았으면 null입니다.
type Who = SessionUser | null;

// @Controller()에 글자를 주지 않으면 주소 앞머리가 없습니다.
@Controller()
export class HealthController {
  // @Inject(DB)는 "DB라는 이름표로 등록된 것을 넣어 달라"는 뜻입니다. private readonly를 붙이면 this.db로 쓸 수 있습니다.
  // 이 저장소는 esbuild로 묶어 데코레이터 메타데이터가 없으므로, 타입만으로는 주입되지 않아 이름표를 꼭 적습니다.
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /health: 서버와 DB가 살아 있는지 확인하는 주소입니다. 배포 뒤 점검과 모니터링이 부릅니다.
  @Get("health")
  async health() {
    // DB에 한 번 연결해 봅니다. 닿지 않으면 오류가 나서 실패 응답이 됩니다.
    await this.db.get();
    return { ok: true };
  }
}

// /auth 로 시작하는 주소들입니다.
@Controller("auth")
export class AuthController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // POST /auth/login: 이메일·비밀번호로 로그인합니다.
  @Post("login")
  // POST는 기본 응답이 201(만들어짐)이라, 무언가를 만들지 않는 요청은 200으로 바꿉니다.
  @HttpCode(200)
  @ApiBody(anyBody)
  // body의 타입이 unknown인 이유: 밖에서 온 값은 믿을 수 없으므로 서비스가 zod로 검증합니다.
  async login(@Body() body: unknown) {
    return auth.login(await this.db.get(), body);
  }

  // POST /auth/demo: 데모 계정으로 들어갑니다(데모 모드에서만 됩니다).
  @Post("demo")
  @HttpCode(200)
  @ApiBody(fieldBody("role"))
  async demo(@Body() body: { role?: unknown } | undefined) {
    return auth.demoLogin(await this.db.get(), body?.role);
  }

  // GET /auth/me: 토큰의 주인을 돌려줍니다. 로그인하지 않았으면 401입니다.
  @Get("me")
  // @Actor()는 이 저장소가 만든 데코레이터로, 가드가 요청에 붙여 둔 사용자를 꺼냅니다.
  me(@Actor() actor: Who) {
    return auth.requireActor(actor);
  }
}

// /problems 로 시작하는 주소들입니다.
@Controller("problems")
export class ProblemsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /problems: 공개 문제 목록입니다. ?q=&level=&tag= 로 거를 수 있습니다.
  @Get()
  @ApiQuery(optionalQuery("q"))
  @ApiQuery(optionalQuery("level"))
  @ApiQuery(optionalQuery("tag"))
  async list(@Query("q") q?: string, @Query("level") level?: string, @Query("tag") tag?: string) {
    // 주소의 값은 언제나 글자라서 숫자로 바꿉니다. 이상한 값은 서비스의 검증이 걸러 냅니다.
    const parsedLevel = level ? Number(level) : undefined;
    return problems.listProblems(await this.db.get(), { q, level: parsedLevel, tag });
  }

  // GET /problems/:slug: 문제 하나입니다. :slug 자리의 값을 @Param으로 받습니다.
  @Get(":slug")
  @ApiParam({ name: "slug", type: String })
  async get(@Param("slug") slug: string) {
    return problems.getProblem(await this.db.get(), slug);
  }

  // GET /problems/:slug/cases: 채점에 쓸 테스트(숨은 테스트 포함)입니다. 로그인한 사람만 받을 수 있습니다.
  @Get(":slug/cases")
  @ApiParam({ name: "slug", type: String })
  async cases(@Actor() actor: Who, @Param("slug") slug: string) {
    return problems.getJudgeCases(await this.db.get(), actor, slug);
  }

  // GET /problems/:slug/note: 내 학습 노트를 읽습니다.
  @Get(":slug/note")
  @ApiParam({ name: "slug", type: String })
  async note(@Actor() actor: Who, @Param("slug") slug: string) {
    return submissions.getNote(await this.db.get(), actor, slug);
  }

  // PUT /problems/:slug/note: 내 학습 노트를 저장합니다. PUT은 "이 자리의 내용을 통째로 바꾼다"는 뜻입니다.
  @Put(":slug/note")
  @ApiParam({ name: "slug", type: String })
  @ApiBody(fieldBody("body"))
  async saveNote(
    @Actor() actor: Who,
    @Param("slug") slug: string,
    @Body() body: { body?: unknown } | undefined,
  ) {
    return submissions.saveNote(await this.db.get(), actor, slug, body?.body);
  }
}

// /me 로 시작하는 주소들입니다(로그인한 사람 자신의 정보).
@Controller("me")
export class MeController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /me/problem-statuses: 문제마다 내가 풀었는지·도전 중인지입니다.
  @Get("problem-statuses")
  async statuses(@Actor() actor: Who) {
    return problems.problemStatuses(await this.db.get(), auth.requireActor(actor));
  }

  // GET /me/stats: 내 학습 통계입니다.
  @Get("stats")
  async stats(@Actor() actor: Who) {
    return submissions.getLearnerStats(await this.db.get(), actor);
  }
}

// /submissions 로 시작하는 주소들입니다.
@Controller("submissions")
export class SubmissionsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // POST /submissions: 제출을 기록합니다. 판정은 서버가 사례별 결과로 다시 계산합니다.
  @Post()
  @ApiBody(anyBody)
  async create(@Actor() actor: Who, @Body() body: unknown) {
    return submissions.createSubmission(await this.db.get(), actor, body);
  }

  // GET /submissions: 내 제출 기록입니다. ?problem= 으로 한 문제만 볼 수 있습니다.
  @Get()
  @ApiQuery(optionalQuery("problem"))
  async list(@Actor() actor: Who, @Query("problem") problem?: string) {
    return submissions.listMySubmissions(await this.db.get(), actor, problem);
  }

  // GET /submissions/:id: 제출 하나(코드 포함)입니다.
  @Get(":id")
  @ApiParam({ name: "id", type: String })
  async get(@Actor() actor: Who, @Param("id") id: string) {
    return submissions.getSubmission(await this.db.get(), actor, id);
  }
}

// /assessments 로 시작하는 주소들입니다(기업의 코딩 테스트).
@Controller("assessments")
export class AssessmentsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /assessments: 우리 기업이 만든 코딩 테스트 목록입니다.
  @Get()
  async list(@Actor() actor: Who) {
    return assessments.listAssessments(await this.db.get(), actor);
  }

  // POST /assessments: 코딩 테스트를 만듭니다.
  @Post()
  @ApiBody(anyBody)
  async create(@Actor() actor: Who, @Body() body: unknown) {
    return assessments.createAssessment(await this.db.get(), actor, body);
  }

  // GET /assessments/:id: 코딩 테스트 하나와 지원자 결과입니다.
  @Get(":id")
  @ApiParam({ name: "id", type: String })
  async get(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.getAssessment(await this.db.get(), actor, id);
  }

  // PATCH /assessments/:id: 진행 중·마감 상태만 바꿉니다. PATCH는 "일부만 고친다"는 뜻입니다.
  @Patch(":id")
  @ApiParam({ name: "id", type: String })
  @ApiBody(fieldBody("status"))
  async setStatus(
    @Actor() actor: Who,
    @Param("id") id: string,
    @Body() body: { status?: unknown } | undefined,
  ) {
    return assessments.setAssessmentStatus(await this.db.get(), actor, id, body?.status);
  }
}

// 초대 코드와 응시에 관한 주소들입니다.
@Controller()
export class AttemptsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /invites/:code: 초대 코드로 코딩 테스트 정보를 봅니다.
  @Get("invites/:code")
  @ApiParam({ name: "code", type: String })
  async invite(@Param("code") code: string) {
    return assessments.getAssessmentByCode(await this.db.get(), code);
  }

  // POST /invites/:code/attempts: 응시를 시작합니다(이미 시작했으면 이어서).
  @Post("invites/:code/attempts")
  @ApiParam({ name: "code", type: String })
  async start(@Actor() actor: Who, @Param("code") code: string) {
    return assessments.startAttempt(await this.db.get(), actor, code);
  }

  // GET /attempts/:id: 응시 화면에 필요한 정보(문제, 남은 시간, 최고 점수)입니다.
  @Get("attempts/:id")
  @ApiParam({ name: "id", type: String })
  async view(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.getAttemptView(await this.db.get(), actor, id);
  }

  // POST /attempts/:id/finish: 응시를 마칩니다.
  @Post("attempts/:id/finish")
  @ApiParam({ name: "id", type: String })
  @HttpCode(200)
  async finish(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.finishAttempt(await this.db.get(), actor, id);
  }
}

// /admin 으로 시작하는 주소들입니다. 서비스가 운영자인지 확인합니다.
@Controller("admin")
export class AdminController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  // GET /admin/stats: 대시보드 숫자입니다.
  @Get("stats")
  async stats(@Actor() actor: Who) {
    return admin.adminStats(await this.db.get(), actor);
  }

  // GET /admin/problems: 비공개까지 포함한 모든 문제입니다.
  @Get("problems")
  async problems(@Actor() actor: Who) {
    return admin.adminListProblems(await this.db.get(), actor);
  }

  // GET /admin/problems/:id: 숨은 테스트와 참고 풀이까지 포함한 문제 전체입니다.
  @Get("problems/:id")
  @ApiParam({ name: "id", type: String })
  async problem(@Actor() actor: Who, @Param("id") id: string) {
    return admin.adminGetProblem(await this.db.get(), actor, id);
  }

  // PUT /admin/problems: 문제를 만들거나 고칩니다.
  @Put("problems")
  @ApiBody(anyBody)
  async save(@Actor() actor: Who, @Body() body: unknown) {
    return admin.adminSaveProblem(await this.db.get(), actor, body);
  }

  // GET /admin/users: 모든 계정입니다.
  @Get("users")
  async users(@Actor() actor: Who) {
    return admin.adminListUsers(await this.db.get(), actor);
  }

  // GET /admin/submissions: 최근 제출입니다.
  @Get("submissions")
  async submissions(@Actor() actor: Who) {
    return admin.adminListSubmissions(await this.db.get(), actor);
  }
}
