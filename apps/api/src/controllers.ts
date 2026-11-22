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
import { admin, assessments, auth, problems, submissions } from "@unravel/core";
import type { SessionUser } from "@unravel/domain";
import { Actor, DB, type DbProvider } from "./shared";

type Who = SessionUser | null;

@Controller()
export class HealthController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get("health")
  async health() {
    await this.db.get();
    return { ok: true };
  }
}

@Controller("auth")
export class AuthController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Post("login")
  @HttpCode(200)
  async login(@Body() body: unknown) {
    return auth.login(await this.db.get(), body);
  }

  @Post("demo")
  @HttpCode(200)
  async demo(@Body() body: { role?: unknown } | undefined) {
    return auth.demoLogin(await this.db.get(), body?.role);
  }

  @Get("me")
  me(@Actor() actor: Who) {
    return auth.requireActor(actor);
  }
}

@Controller("problems")
export class ProblemsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get()
  async list(@Query("q") q?: string, @Query("level") level?: string, @Query("tag") tag?: string) {
    const parsedLevel = level ? Number(level) : undefined;
    return problems.listProblems(await this.db.get(), { q, level: parsedLevel, tag });
  }

  @Get(":slug")
  async get(@Param("slug") slug: string) {
    return problems.getProblem(await this.db.get(), slug);
  }

  @Get(":slug/cases")
  async cases(@Actor() actor: Who, @Param("slug") slug: string) {
    return problems.getJudgeCases(await this.db.get(), actor, slug);
  }

  @Get(":slug/note")
  async note(@Actor() actor: Who, @Param("slug") slug: string) {
    return submissions.getNote(await this.db.get(), actor, slug);
  }

  @Put(":slug/note")
  async saveNote(
    @Actor() actor: Who,
    @Param("slug") slug: string,
    @Body() body: { body?: unknown } | undefined,
  ) {
    return submissions.saveNote(await this.db.get(), actor, slug, body?.body);
  }
}

@Controller("me")
export class MeController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get("problem-statuses")
  async statuses(@Actor() actor: Who) {
    return problems.problemStatuses(await this.db.get(), auth.requireActor(actor));
  }

  @Get("stats")
  async stats(@Actor() actor: Who) {
    return submissions.getLearnerStats(await this.db.get(), actor);
  }
}

@Controller("submissions")
export class SubmissionsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Post()
  async create(@Actor() actor: Who, @Body() body: unknown) {
    return submissions.createSubmission(await this.db.get(), actor, body);
  }

  @Get()
  async list(@Actor() actor: Who, @Query("problem") problem?: string) {
    return submissions.listMySubmissions(await this.db.get(), actor, problem);
  }

  @Get(":id")
  async get(@Actor() actor: Who, @Param("id") id: string) {
    return submissions.getSubmission(await this.db.get(), actor, id);
  }
}

@Controller("assessments")
export class AssessmentsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get()
  async list(@Actor() actor: Who) {
    return assessments.listAssessments(await this.db.get(), actor);
  }

  @Post()
  async create(@Actor() actor: Who, @Body() body: unknown) {
    return assessments.createAssessment(await this.db.get(), actor, body);
  }

  @Get(":id")
  async get(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.getAssessment(await this.db.get(), actor, id);
  }

  @Patch(":id")
  async setStatus(
    @Actor() actor: Who,
    @Param("id") id: string,
    @Body() body: { status?: unknown } | undefined,
  ) {
    return assessments.setAssessmentStatus(await this.db.get(), actor, id, body?.status);
  }
}

@Controller()
export class AttemptsController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get("invites/:code")
  async invite(@Param("code") code: string) {
    return assessments.getAssessmentByCode(await this.db.get(), code);
  }

  @Post("invites/:code/attempts")
  async start(@Actor() actor: Who, @Param("code") code: string) {
    return assessments.startAttempt(await this.db.get(), actor, code);
  }

  @Get("attempts/:id")
  async view(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.getAttemptView(await this.db.get(), actor, id);
  }

  @Post("attempts/:id/finish")
  @HttpCode(200)
  async finish(@Actor() actor: Who, @Param("id") id: string) {
    return assessments.finishAttempt(await this.db.get(), actor, id);
  }
}

@Controller("admin")
export class AdminController {
  constructor(@Inject(DB) private readonly db: DbProvider) {}

  @Get("stats")
  async stats(@Actor() actor: Who) {
    return admin.adminStats(await this.db.get(), actor);
  }

  @Get("problems")
  async problems(@Actor() actor: Who) {
    return admin.adminListProblems(await this.db.get(), actor);
  }

  @Get("problems/:id")
  async problem(@Actor() actor: Who, @Param("id") id: string) {
    return admin.adminGetProblem(await this.db.get(), actor, id);
  }

  @Put("problems")
  async save(@Actor() actor: Who, @Body() body: unknown) {
    return admin.adminSaveProblem(await this.db.get(), actor, body);
  }

  @Get("users")
  async users(@Actor() actor: Who) {
    return admin.adminListUsers(await this.db.get(), actor);
  }

  @Get("submissions")
  async submissions(@Actor() actor: Who) {
    return admin.adminListSubmissions(await this.db.get(), actor);
  }
}
