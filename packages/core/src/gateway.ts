// 웹과 백오피스가 데이터를 읽고 쓰는 "단 하나의 창구"(Gateway)입니다.
// 화면은 DB인지 API인지 모른 채 이 창구의 함수만 부릅니다. 그래서 데이터 원본을 바꿔도 화면 코드는 그대로입니다.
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

// 로그인 토큰입니다. 없을 수도 있습니다.
type Token = string | null | undefined;

// 창구가 가져야 할 함수의 목록입니다(interface). 구현은 둘입니다.
// - 로컬 구현(이 파일): 같은 프로세스에서 서비스를 바로 부릅니다(개발, 공개 데모의 메모리 PGlite).
// - HTTP 구현(http-gateway.ts): NestJS API(apps/api)를 부릅니다. API도 같은 서비스를 씁니다.
export interface Gateway {
  // 로그인과 내 정보
  login(input: unknown): Promise<AuthResult>;
  demoLogin(role: unknown): Promise<AuthResult>;
  me(token: Token): Promise<SessionUser | null>;

  // 문제
  listProblems(filter?: unknown): Promise<ProblemSummary[]>;
  getProblem(slug: string): Promise<ProblemDetail>;
  getJudgeCases(token: Token, slug: string): Promise<JudgeCases>;
  problemStatuses(token: Token): Promise<Record<string, "solved" | "tried">>;

  // 제출과 학습 노트
  createSubmission(token: Token, input: unknown): Promise<Submission>;
  listMySubmissions(token: Token, problemSlug?: string): Promise<Submission[]>;
  getSubmission(token: Token, id: string): Promise<SubmissionDetail>;
  getLearnerStats(token: Token): Promise<LearnerStats>;
  getNote(token: Token, slug: string): Promise<Note>;
  saveNote(token: Token, slug: string, body: unknown): Promise<Note>;

  // 코딩 테스트와 응시
  listAssessments(token: Token): Promise<AssessmentSummary[]>;
  createAssessment(token: Token, input: unknown): Promise<AssessmentSummary>;
  getAssessment(token: Token, id: string): Promise<AssessmentDetail>;
  setAssessmentStatus(token: Token, id: string, status: unknown): Promise<AssessmentSummary>;
  getAssessmentByCode(code: string): Promise<AssessmentSummary>;
  startAttempt(token: Token, code: string): Promise<Attempt>;
  getAttemptView(token: Token, attemptId: string): Promise<AttemptView>;
  finishAttempt(token: Token, attemptId: string): Promise<Attempt>;

  // 백오피스
  adminStats(token: Token): Promise<AdminStats>;
  adminListProblems(token: Token): Promise<ProblemSummary[]>;
  adminGetProblem(token: Token, id: string): Promise<ProblemFull>;
  adminSaveProblem(token: Token, input: unknown): Promise<ProblemFull>;
  adminListUsers(token: Token): Promise<UserRow[]>;
  adminListSubmissions(token: Token): Promise<SubmissionDetail[]>;
}

// 로컬 구현을 만듭니다. getDb는 DB 연결을 돌려주는 함수입니다.
export function createLocalGateway(getDb: () => Promise<Db>): Gateway {
  // 서비스 함수(db, 사용자, ...인자)를 창구 함수(토큰, ...인자)로 바꿔 주는 도우미입니다.
  // 토큰으로 사용자를 찾아 서비스에 넘깁니다. <A, R>은 "인자와 결과의 타입을 그대로 이어 준다"는 뜻입니다(제네릭).
  const withActor =
    <A extends unknown[], R>(fn: (db: Db, actor: SessionUser | null, ...args: A) => Promise<R>) =>
    async (token: Token, ...args: A): Promise<R> => {
      const db = await getDb();
      return fn(db, await auth.actorFromToken(db, token), ...args);
    };
  // 사용자가 필요 없는 서비스 함수용 도우미입니다. DB만 넣어 줍니다.
  const withDb =
    <A extends unknown[], R>(fn: (db: Db, ...args: A) => Promise<R>) =>
    async (...args: A): Promise<R> =>
      fn(await getDb(), ...args);

  // 서비스 함수를 하나씩 감싸 창구의 모양으로 만듭니다.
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

    // 이 두 서비스 함수는 셋째 인자(테스트용 시각·기간)가 더 있어, 창구에는 드러나지 않게 감쌉니다.
    adminStats: withActor((db, actor) => admin.adminStats(db, actor)),
    adminListProblems: withActor(admin.adminListProblems),
    adminGetProblem: withActor(admin.adminGetProblem),
    adminSaveProblem: withActor(admin.adminSaveProblem),
    adminListUsers: withActor(admin.adminListUsers),
    adminListSubmissions: withActor((db, actor) => admin.adminListSubmissions(db, actor)),
  };
}
