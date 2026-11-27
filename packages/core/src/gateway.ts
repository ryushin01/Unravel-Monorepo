import type {
  AdminStats,
  AssessmentDetail,
  AssessmentSummary,
  Attempt,
  AttemptView,
  AuthResult,
  JudgeCases,
  LearnerStats,
  Note,
  ProblemDetail,
  ProblemFull,
  ProblemSummary,
  SessionUser,
  Submission,
  SubmissionDetail,
  UserRow,
} from "@unravel/domain";
import type { Db } from "./db/client";
import * as admin from "./services/admin";
import * as assessments from "./services/assessments";
import * as auth from "./services/auth";
import * as problemService from "./services/problems";
import * as subs from "./services/submissions";

type Token = string | null | undefined;

/**
 * 웹·백오피스가 데이터를 읽고 쓰는 단 하나의 창구.
 * - 로컬 구현: 같은 프로세스에서 서비스를 바로 부른다(개발, 공개 데모의 메모리 PGlite).
 * - HTTP 구현(http-gateway.ts): NestJS API(apps/api)를 부른다. API도 같은 서비스를 쓴다.
 */
export interface Gateway {
  login(input: unknown): Promise<AuthResult>;
  demoLogin(role: unknown): Promise<AuthResult>;
  me(token: Token): Promise<SessionUser | null>;

  listProblems(filter?: unknown): Promise<ProblemSummary[]>;
  getProblem(slug: string): Promise<ProblemDetail>;
  getJudgeCases(token: Token, slug: string): Promise<JudgeCases>;
  problemStatuses(token: Token): Promise<Record<string, "solved" | "tried">>;

  createSubmission(token: Token, input: unknown): Promise<Submission>;
  listMySubmissions(token: Token, problemSlug?: string): Promise<Submission[]>;
  getSubmission(token: Token, id: string): Promise<SubmissionDetail>;
  getLearnerStats(token: Token): Promise<LearnerStats>;
  getNote(token: Token, slug: string): Promise<Note>;
  saveNote(token: Token, slug: string, body: unknown): Promise<Note>;

  listAssessments(token: Token): Promise<AssessmentSummary[]>;
  createAssessment(token: Token, input: unknown): Promise<AssessmentSummary>;
  getAssessment(token: Token, id: string): Promise<AssessmentDetail>;
  setAssessmentStatus(token: Token, id: string, status: unknown): Promise<AssessmentSummary>;
  getAssessmentByCode(code: string): Promise<AssessmentSummary>;
  startAttempt(token: Token, code: string): Promise<Attempt>;
  getAttemptView(token: Token, attemptId: string): Promise<AttemptView>;
  finishAttempt(token: Token, attemptId: string): Promise<Attempt>;

  adminStats(token: Token): Promise<AdminStats>;
  adminListProblems(token: Token): Promise<ProblemSummary[]>;
  adminGetProblem(token: Token, id: string): Promise<ProblemFull>;
  adminSaveProblem(token: Token, input: unknown): Promise<ProblemFull>;
  adminListUsers(token: Token): Promise<UserRow[]>;
  adminListSubmissions(token: Token): Promise<SubmissionDetail[]>;
}

export function createLocalGateway(getDb: () => Promise<Db>): Gateway {
  const withActor =
    <A extends unknown[], R>(fn: (db: Db, actor: SessionUser | null, ...args: A) => Promise<R>) =>
    async (token: Token, ...args: A): Promise<R> => {
      const db = await getDb();
      return fn(db, await auth.actorFromToken(db, token), ...args);
    };
  const withDb =
    <A extends unknown[], R>(fn: (db: Db, ...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> =>
      fn(await getDb(), ...args);

  return {
    login: withDb(auth.login),
    demoLogin: withDb(auth.demoLogin),
    me: withDb(auth.actorFromToken),

    listProblems: withDb(problemService.listProblems),
    getProblem: withDb(problemService.getProblem),
    getJudgeCases: withActor(problemService.getJudgeCases),
    problemStatuses: withActor(problemService.problemStatuses),

    createSubmission: withActor(subs.createSubmission),
    listMySubmissions: withActor(subs.listMySubmissions),
    getSubmission: withActor(subs.getSubmission),
    getLearnerStats: withActor(subs.getLearnerStats),
    getNote: withActor(subs.getNote),
    saveNote: withActor(subs.saveNote),

    listAssessments: withActor(assessments.listAssessments),
    createAssessment: withActor(assessments.createAssessment),
    getAssessment: withActor(assessments.getAssessment),
    setAssessmentStatus: withActor(assessments.setAssessmentStatus),
    getAssessmentByCode: withDb(assessments.getAssessmentByCode),
    startAttempt: withActor(assessments.startAttempt),
    getAttemptView: withActor(assessments.getAttemptView),
    finishAttempt: withActor(assessments.finishAttempt),

    adminStats: withActor((db, actor) => admin.adminStats(db, actor)),
    adminListProblems: withActor(admin.adminListProblems),
    adminGetProblem: withActor(admin.adminGetProblem),
    adminSaveProblem: withActor(admin.adminSaveProblem),
    adminListUsers: withActor(admin.adminListUsers),
    adminListSubmissions: withActor((db, actor) => admin.adminListSubmissions(db, actor)),
  };
}
