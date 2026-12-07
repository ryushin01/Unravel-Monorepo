// 코딩 테스트(기업이 여는 시험)와 응시 서비스입니다.
import {
  type AssessmentDetail,
  type AssessmentSummary,
  type Attempt,
  type AttemptView,
  assessmentInputSchema,
  assessmentStatusSchema,
  inviteCodeSchema,
  type SessionUser,
  scoreOf,
} from "@unravel/domain";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import {
  assessmentProblems,
  assessments,
  attempts,
  companies,
  problems,
  submissions,
  users,
} from "../db/schema";
import { AppError, validate } from "../errors";
import { requireActor } from "./auth";
import { detailColumns, submissionCounts, toDetail } from "./problems";
import { deadlineOf, querySubmissions } from "./submissions";
import { isUuid } from "./uuid";

// 코딩 테스트 표의 한 줄 타입입니다.
type AssessmentRow = typeof assessments.$inferSelect;

// 초대 코드에 쓰는 글자입니다. 헷갈리기 쉬운 글자(0과 O, 1과 I)는 뺐습니다.
const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// 0 이상 max 미만의 고른 난수입니다. Web Crypto라 서버(Node)와 정적 데모(브라우저)에서 함께 씁니다. 초대 코드는 추측하기 어려워야 해서 Math.random을 쓰지 않습니다.
function randomIndex(max: number): number {
  // 단순히 나머지(%)만 쓰면 일부 숫자가 조금 더 자주 나옵니다. 한도를 넘는 값은 버리고 다시 뽑아 치우침을 없앱니다.
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  for (;;) {
    // 운영체제의 안전한 난수로 32비트 정수 하나를 채웁니다.
    crypto.getRandomValues(buffer);
    const value = buffer[0] ?? 0;
    // 한도 안의 값만 나머지를 내어 돌려주고, 넘으면 다시 뽑습니다.
    if (value < limit) return value % max;
  }
}

// 6자 초대 코드를 만듭니다.
function newInviteCode(): string {
  return Array.from({ length: 6 }, () => INVITE_ALPHABET[randomIndex(INVITE_ALPHABET.length)]).join(
    "",
  );
}

// 코딩 테스트 줄들을 요약 모양으로 바꿉니다. 문제 수·응시자 수·회사 이름을 한꺼번에 읽어 붙입니다.
async function summaries(db: Db, rows: AssessmentRow[]): Promise<AssessmentSummary[]> {
  // 줄이 없으면 질의를 보내지 않고 끝냅니다.
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  // 세 질의를 동시에 보냅니다. 줄마다 따로 묻지 않고 한 번에 묶어 묻습니다(N+1 질의 방지).
  const [problemCounts, attemptCounts, companyRows] = await Promise.all([
    db
      // 코딩 테스트마다 출제 문제 수를 셉니다.
      .select({ id: assessmentProblems.assessmentId, count: sql<number>`count(*)::int` })
      .from(assessmentProblems)
      .where(inArray(assessmentProblems.assessmentId, ids))
      .groupBy(assessmentProblems.assessmentId),
    db
      // 코딩 테스트마다 응시자 수를 셉니다.
      .select({ id: attempts.assessmentId, count: sql<number>`count(*)::int` })
      .from(attempts)
      .where(inArray(attempts.assessmentId, ids))
      .groupBy(attempts.assessmentId),
    // 회사 이름을 붙이려고 회사 표를 읽습니다(회사 수는 적습니다).
    db.select().from(companies),
  ]);
  // id로 바로 찾을 수 있게 Map으로 바꿉니다.
  const pc = new Map(problemCounts.map((r) => [r.id, Number(r.count)]));
  const ac = new Map(attemptCounts.map((r) => [r.id, Number(r.count)]));
  const cn = new Map(companyRows.map((r) => [r.id, r.name]));
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    durationMinutes: row.durationMinutes,
    inviteCode: row.inviteCode,
    status: row.status,
    companyName: cn.get(row.companyId) ?? "",
    // 문제나 응시가 없는 코딩 테스트는 묶음 질의에 나오지 않으므로 0으로 둡니다.
    problemCount: pc.get(row.id) ?? 0,
    attemptCount: ac.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
  }));
}

// 기업 담당자인지, 회사에 속해 있는지 확인하고 회사 id를 돌려줍니다.
function companyOf(actor: SessionUser | null): { user: SessionUser; companyId: string } {
  // 로그인하지 않았거나 기업 담당자가 아니면 여기서 오류를 던집니다.
  const user = requireActor(actor, "company");
  // 기업 역할이라도 회사가 연결되지 않은 계정은 막습니다.
  if (!user.companyId) throw new AppError("FORBIDDEN", "회사에 속한 계정이 아닙니다.");
  return { user, companyId: user.companyId };
}

// 우리 회사가 만든 코딩 테스트 목록입니다(최신순).
export async function listAssessments(
  db: Db,
  actor: SessionUser | null,
): Promise<AssessmentSummary[]> {
  const { companyId } = companyOf(actor);
  const rows = await db
    .select()
    .from(assessments)
    // 우리 회사 것만 읽습니다.
    .where(eq(assessments.companyId, companyId))
    .orderBy(desc(assessments.createdAt));
  return summaries(db, rows);
}

// 코딩 테스트를 만듭니다.
export async function createAssessment(
  db: Db,
  actor: SessionUser | null,
  input: unknown,
): Promise<AssessmentSummary> {
  const { companyId } = companyOf(actor);
  // 제목·시간·문제 목록을 zod로 검증합니다. 틀리면 칸별 오류를 던집니다.
  const parsed = validate(assessmentInputSchema, input);
  // 같은 문제를 두 번 고른 경우를 없앱니다(Set).
  const slugs = [...new Set(parsed.problemSlugs)];
  // 고른 문제가 모두 공개된 문제인지 확인합니다.
  const found = await db
    .select({ id: problems.id, slug: problems.slug })
    .from(problems)
    .where(and(inArray(problems.slug, slugs), eq(problems.published, true)));
  // 찾은 수가 고른 수보다 적으면 없거나 비공개인 문제가 섞인 것입니다.
  if (found.length !== slugs.length) {
    throw new AppError("VALIDATION", "고를 수 없는 문제가 있습니다.", {
      problemSlugs: "공개된 문제만 고를 수 있습니다.",
    });
  }
  // 주소 이름으로 문제 id를 찾는 표입니다.
  const idOf = new Map(found.map((f) => [f.slug, f.id]));

  // 초대 코드가 겹치면 다시 만듭니다(다섯 번까지).
  for (let tries = 0; tries < 5; tries++) {
    const inviteCode = newInviteCode();
    const [taken] = await db
      .select({ id: assessments.id })
      .from(assessments)
      .where(eq(assessments.inviteCode, inviteCode));
    // 이미 쓰는 코드면 새로 만들어 다시 확인합니다.
    if (taken) continue;
    // 트랜잭션: 코딩 테스트와 출제 문제를 "둘 다 넣거나 둘 다 넣지 않게" 묶습니다. 중간에 실패해 반쪽만 남는 일을 막습니다.
    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(assessments)
        .values({
          companyId,
          title: parsed.title,
          description: parsed.description,
          durationMinutes: parsed.durationMinutes,
          inviteCode,
        })
        // 넣은 줄(자동으로 만든 id 포함)을 돌려받습니다.
        .returning();
      if (!row) throw new Error("코딩 테스트를 저장하지 못했습니다.");
      // 고른 순서(position)대로 출제 문제를 넣습니다.
      await tx.insert(assessmentProblems).values(
        slugs.map((slug, position) => ({
          assessmentId: row.id,
          problemId: idOf.get(slug) ?? "",
          position,
        })),
      );
      return row;
    });
    // 화면에 돌려줄 요약 모양으로 바꿉니다.
    const [summary] = await summaries(db, [created]);
    if (summary) return summary;
  }
  // 다섯 번 모두 겹치는 일은 거의 없지만, 끝없이 돌지 않게 멈춥니다.
  throw new AppError("CONFLICT", "초대 코드를 만들지 못했습니다. 다시 시도해 주세요.");
}

// 코딩 테스트에 든 문제의 이름표(주소 이름·제목·난이도)를 출제 순서대로 읽습니다. 본문과 테스트는 읽지 않습니다.
async function problemsOf(db: Db, assessmentId: string) {
  return db
    .select({ slug: problems.slug, title: problems.title, level: problems.level })
    .from(assessmentProblems)
    .innerJoin(problems, eq(assessmentProblems.problemId, problems.id))
    .where(eq(assessmentProblems.assessmentId, assessmentId))
    .orderBy(asc(assessmentProblems.position));
}

// 문제마다 가장 좋은 제출 결과를 고릅니다(통과 비율이 가장 높은 것).
function bestBySlug(subs: { problemSlug: string; passed: number; total: number }[]) {
  const best: Record<string, { passed: number; total: number }> = {};
  for (const s of subs) {
    const current = best[s.problemSlug];
    // s.passed / s.total > current.passed / current.total) { || 처음 보는 문제이거나 통과 비율이 더 높으면 바꿉니다.
    if (!current || s.passed / s.total > current.passed / current.total) {
      best[s.problemSlug] = { passed: s.passed, total: s.total };
    }
  }
  return best;
}

// 응시 줄을 화면에 돌려줄 모양으로 바꿉니다. 마감 시각을 계산해 넣습니다.
function toAttempt(
  row: typeof attempts.$inferSelect,
  assessment: AssessmentRow,
  user: { name: string; email: string },
  score: number,
): Attempt {
  return {
    id: row.id,
    assessmentId: row.assessmentId,
    candidateName: user.name,
    candidateEmail: user.email,
    startedAt: row.startedAt.toISOString(),
    // 시작 시각에 제한 시간을 더한 마감 시각입니다.
    deadline: deadlineOf(row.startedAt, assessment.durationMinutes).toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
    score,
  };
}

// 코딩 테스트 하나와 지원자 결과입니다.
export async function getAssessment(
  db: Db,
  actor: SessionUser | null,
  id: string,
): Promise<AssessmentDetail> {
  const { companyId } = companyOf(actor);
  const [row] = await db.select().from(assessments).where(eq(assessments.id, id)).limit(1);
  // 다른 회사의 코딩 테스트는 "없음"으로 답합니다.
  if (!row || row.companyId !== companyId)
    throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  const [summary] = await summaries(db, [row]);
  if (!summary) throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  const problemRows = await problemsOf(db, row.id);
  const attemptRows = await db
    .select({ attempt: attempts, name: users.name, email: users.email })
    .from(attempts)
    .innerJoin(users, eq(attempts.userId, users.id))
    .where(eq(attempts.assessmentId, row.id))
    .orderBy(asc(attempts.startedAt));
  // 응시가 있을 때만 그 응시들의 제출을 한 번에 읽습니다.
  // 한 번에 최대 500건까지 읽습니다.
  const allSubs = attemptRows.length
    ? await querySubmissions(
        db,
        inArray(
          submissions.attemptId,
          attemptRows.map((a) => a.attempt.id),
        ),
        500,
      )
    : [];
  return {
    ...summary,
    problems: problemRows,
    // 응시마다 제출을 나눠 붙이고 점수를 계산합니다.
    attempts: attemptRows.map(({ attempt, name, email }) => {
      // 이 응시의 제출만 고릅니다.
      const subs = allSubs.filter((s) => s.attemptId === attempt.id);
      return {
        // 문제별 최고 결과로 점수를 매깁니다(풀지 않은 문제는 0점).
        ...toAttempt(attempt, row, { name, email }, scoreOf(bestBySlug(subs), problemRows.length)),
        submissions: subs,
      };
    }),
  };
}

// 진행 중·마감 상태를 바꿉니다.
export async function setAssessmentStatus(
  db: Db,
  actor: SessionUser | null,
  id: string,
  status: unknown,
): Promise<AssessmentSummary> {
  const { companyId } = companyOf(actor);
  // "open"·"closed" 중 하나인지 검증합니다.
  const parsed = validate(assessmentStatusSchema, status);
  // 조건에 회사 id를 넣어, 다른 회사의 것은 고쳐지지 않게 합니다. 고쳐진 줄이 없으면 "없음"입니다.
  const [row] = await db
    .update(assessments)
    .set({ status: parsed })
    .where(and(eq(assessments.id, id), eq(assessments.companyId, companyId)))
    .returning();
  if (!row) throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  const [summary] = await summaries(db, [row]);
  if (!summary) throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  return summary;
}

// 초대 코드로 지원자에게 보여 줄 안내를 읽습니다. 진행 중인 것만 찾습니다.
export async function getAssessmentByCode(db: Db, code: unknown): Promise<AssessmentSummary> {
  // 코드 모양이 틀리면 DB에 묻지 않고 안내합니다.
  const parsed = inviteCodeSchema.safeParse(code);
  if (!parsed.success)
    throw new AppError("VALIDATION", "초대 코드는 영문·숫자 6자입니다.", {
      code: "초대 코드는 영문·숫자 6자입니다.",
    });
  const [row] = await db
    .select()
    .from(assessments)
    .where(eq(assessments.inviteCode, parsed.data))
    .limit(1);
  // 없거나 마감됐으면 같은 문구로 답합니다.
  if (row?.status !== "open") {
    throw new AppError("NOT_FOUND", "진행 중인 코딩 테스트를 찾지 못했습니다.", {
      code: "코드를 다시 확인해 주세요.",
    });
  }
  const [summary] = await summaries(db, [row]);
  if (!summary) throw new AppError("NOT_FOUND", "진행 중인 코딩 테스트를 찾지 못했습니다.");
  return summary;
}

// 응시를 시작합니다. 이미 시작했으면 같은 응시를 돌려줍니다(시간은 처음 시작한 때부터 흐릅니다).
export async function startAttempt(
  db: Db,
  actor: SessionUser | null,
  code: unknown,
): Promise<Attempt> {
  const user = requireActor(actor, "learner");
  // 코드가 맞고 진행 중인 코딩 테스트인지 먼저 확인합니다.
  const summary = await getAssessmentByCode(db, code);
  const [assessment] = await db
    .select()
    .from(assessments)
    .where(eq(assessments.id, summary.id))
    .limit(1);
  if (!assessment) throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  // 이미 시작한 응시가 있는지 봅니다.
  const [existing] = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.assessmentId, assessment.id), eq(attempts.userId, user.id)))
    .limit(1);
  // 없으면 새로 넣습니다. 두 탭에서 동시에 눌러도 고유 인덱스 때문에 하나만 들어갑니다(onConflictDoNothing).
  const row =
    existing ??
    (
      await db
        .insert(attempts)
        .values({ assessmentId: assessment.id, userId: user.id })
        .onConflictDoNothing()
        .returning()
    )[0];
  if (!row) throw new AppError("CONFLICT", "응시를 시작하지 못했습니다. 다시 시도해 주세요.");
  // 막 시작했거나 이어 하는 응시입니다. 점수는 응시 화면에서 다시 계산합니다.
  return toAttempt(row, assessment, user, 0);
}

// 응시 화면에 필요한 정보입니다.
export async function getAttemptView(
  db: Db,
  actor: SessionUser | null,
  attemptId: string,
): Promise<AttemptView> {
  const user = requireActor(actor);
  // UUID 모양이 아니면 DB에 묻지 않습니다.
  if (!isUuid(attemptId)) throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  const [row] = await db
    .select({ attempt: attempts, assessment: assessments })
    .from(attempts)
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .where(eq(attempts.id, attemptId))
    .limit(1);
  // 남의 응시는 "없음"으로 답합니다.
  if (!row || row.attempt.userId !== user.id)
    throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  // 요약·문제 본문·이 응시의 제출은 서로 기다릴 필요가 없어 동시에 읽습니다.
  // 문제는 화면에 필요한 열만 고릅니다(숨은 테스트는 제출할 때 getJudgeCases로 따로 받습니다).
  const [[summary], problemRows, subs] = await Promise.all([
    summaries(db, [row.assessment]),
    db
      .select(detailColumns)
      .from(assessmentProblems)
      .innerJoin(problems, eq(assessmentProblems.problemId, problems.id))
      .where(eq(assessmentProblems.assessmentId, row.assessment.id))
      .orderBy(asc(assessmentProblems.position)),
    querySubmissions(db, eq(submissions.attemptId, attemptId), 500),
  ]);
  if (!summary) throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  // 출제된 문제들의 제출 합계만 셉니다.
  const counts = await submissionCounts(
    db,
    problemRows.map((problem) => problem.id),
  );
  // 문제별 최고 결과입니다. 화면이 문제마다 통과 표시를 할 때도 씁니다.
  const best = bestBySlug(subs);
  return {
    attempt: toAttempt(row.attempt, row.assessment, user, scoreOf(best, problemRows.length)),
    assessment: summary,
    // 코딩 테스트 중에는 단계별 해설과 모범 답안 해설을 내려 주지 않습니다. 화면에서 숨기는 것이 아니라 서버가 아예 보내지 않습니다.
    problems: problemRows.map((problem) => ({
      ...toDetail(problem, counts),
      steps: [],
      editorial: null,
    })),
    best,
  };
}

// 응시를 마칩니다.
export async function finishAttempt(
  db: Db,
  actor: SessionUser | null,
  attemptId: string,
): Promise<Attempt> {
  const user = requireActor(actor, "learner");
  // 권한과 존재 여부는 getAttemptView가 확인합니다.
  const view = await getAttemptView(db, user, attemptId);
  // 이미 마쳤으면 그대로 돌려줍니다(두 번 눌러도 안전합니다).
  if (view.attempt.finishedAt) return view.attempt;
  const [row] = await db
    .update(attempts)
    .set({ finishedAt: new Date() })
    .where(and(eq(attempts.id, attemptId), eq(attempts.userId, user.id)))
    .returning();
  if (!row) throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  return { ...view.attempt, finishedAt: row.finishedAt?.toISOString() ?? null };
}
