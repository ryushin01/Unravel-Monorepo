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

type AssessmentRow = typeof assessments.$inferSelect;

const INVITE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** 0 이상 max 미만의 고른 난수. Web Crypto라 서버(Node)와 정적 데모(브라우저)에서 함께 쓴다. */
function randomIndex(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buffer = new Uint32Array(1);
  for (;;) {
    crypto.getRandomValues(buffer);
    const value = buffer[0] ?? 0;
    if (value < limit) return value % max;
  }
}

function newInviteCode(): string {
  return Array.from({ length: 6 }, () => INVITE_ALPHABET[randomIndex(INVITE_ALPHABET.length)]).join(
    "",
  );
}

async function summaries(db: Db, rows: AssessmentRow[]): Promise<AssessmentSummary[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [problemCounts, attemptCounts, companyRows] = await Promise.all([
    db
      .select({ id: assessmentProblems.assessmentId, count: sql<number>`count(*)::int` })
      .from(assessmentProblems)
      .where(inArray(assessmentProblems.assessmentId, ids))
      .groupBy(assessmentProblems.assessmentId),
    db
      .select({ id: attempts.assessmentId, count: sql<number>`count(*)::int` })
      .from(attempts)
      .where(inArray(attempts.assessmentId, ids))
      .groupBy(attempts.assessmentId),
    db.select().from(companies),
  ]);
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
    problemCount: pc.get(row.id) ?? 0,
    attemptCount: ac.get(row.id) ?? 0,
    createdAt: row.createdAt.toISOString(),
  }));
}

function companyOf(actor: SessionUser | null): { user: SessionUser; companyId: string } {
  const user = requireActor(actor, "company");
  if (!user.companyId) throw new AppError("FORBIDDEN", "회사에 속한 계정이 아닙니다.");
  return { user, companyId: user.companyId };
}

export async function listAssessments(
  db: Db,
  actor: SessionUser | null,
): Promise<AssessmentSummary[]> {
  const { companyId } = companyOf(actor);
  const rows = await db
    .select()
    .from(assessments)
    .where(eq(assessments.companyId, companyId))
    .orderBy(desc(assessments.createdAt));
  return summaries(db, rows);
}

export async function createAssessment(
  db: Db,
  actor: SessionUser | null,
  input: unknown,
): Promise<AssessmentSummary> {
  const { companyId } = companyOf(actor);
  const parsed = validate(assessmentInputSchema, input);
  const slugs = [...new Set(parsed.problemSlugs)];
  const found = await db
    .select({ id: problems.id, slug: problems.slug })
    .from(problems)
    .where(and(inArray(problems.slug, slugs), eq(problems.published, true)));
  if (found.length !== slugs.length) {
    throw new AppError("VALIDATION", "고를 수 없는 문제가 있습니다.", {
      problemSlugs: "공개된 문제만 고를 수 있습니다.",
    });
  }
  const idOf = new Map(found.map((f) => [f.slug, f.id]));

  for (let tries = 0; tries < 5; tries++) {
    const inviteCode = newInviteCode();
    const [taken] = await db
      .select({ id: assessments.id })
      .from(assessments)
      .where(eq(assessments.inviteCode, inviteCode));
    if (taken) continue;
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
        .returning();
      if (!row) throw new Error("코딩 테스트를 저장하지 못했습니다.");
      await tx.insert(assessmentProblems).values(
        slugs.map((slug, position) => ({
          assessmentId: row.id,
          problemId: idOf.get(slug) ?? "",
          position,
        })),
      );
      return row;
    });
    const [summary] = await summaries(db, [created]);
    if (summary) return summary;
  }
  throw new AppError("CONFLICT", "초대 코드를 만들지 못했습니다. 다시 시도해 주세요.");
}

/** 코딩 테스트에 든 문제의 이름표(주소 이름·제목·난이도)를 낸 순서대로. 본문과 테스트는 읽지 않는다. */
async function problemsOf(db: Db, assessmentId: string) {
  return db
    .select({ slug: problems.slug, title: problems.title, level: problems.level })
    .from(assessmentProblems)
    .innerJoin(problems, eq(assessmentProblems.problemId, problems.id))
    .where(eq(assessmentProblems.assessmentId, assessmentId))
    .orderBy(asc(assessmentProblems.position));
}

function bestBySlug(subs: { problemSlug: string; passed: number; total: number }[]) {
  const best: Record<string, { passed: number; total: number }> = {};
  for (const s of subs) {
    const current = best[s.problemSlug];
    if (!current || s.passed / s.total > current.passed / current.total) {
      best[s.problemSlug] = { passed: s.passed, total: s.total };
    }
  }
  return best;
}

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
    deadline: deadlineOf(row.startedAt, assessment.durationMinutes).toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
    score,
  };
}

export async function getAssessment(
  db: Db,
  actor: SessionUser | null,
  id: string,
): Promise<AssessmentDetail> {
  const { companyId } = companyOf(actor);
  const [row] = await db.select().from(assessments).where(eq(assessments.id, id)).limit(1);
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
    attempts: attemptRows.map(({ attempt, name, email }) => {
      const subs = allSubs.filter((s) => s.attemptId === attempt.id);
      return {
        ...toAttempt(attempt, row, { name, email }, scoreOf(bestBySlug(subs), problemRows.length)),
        submissions: subs,
      };
    }),
  };
}

export async function setAssessmentStatus(
  db: Db,
  actor: SessionUser | null,
  id: string,
  status: unknown,
): Promise<AssessmentSummary> {
  const { companyId } = companyOf(actor);
  const parsed = validate(assessmentStatusSchema, status);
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

/** 초대 코드로 지원자에게 보여 줄 안내. 진행 중인 테스트만 */
export async function getAssessmentByCode(db: Db, code: unknown): Promise<AssessmentSummary> {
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
  if (row?.status !== "open") {
    throw new AppError("NOT_FOUND", "진행 중인 코딩 테스트를 찾지 못했습니다.", {
      code: "코드를 다시 확인해 주세요.",
    });
  }
  const [summary] = await summaries(db, [row]);
  if (!summary) throw new AppError("NOT_FOUND", "진행 중인 코딩 테스트를 찾지 못했습니다.");
  return summary;
}

/** 응시를 시작한다. 이미 시작했으면 같은 응시를 돌려준다(시간은 처음 시작한 때부터). */
export async function startAttempt(
  db: Db,
  actor: SessionUser | null,
  code: unknown,
): Promise<Attempt> {
  const user = requireActor(actor, "learner");
  const summary = await getAssessmentByCode(db, code);
  const [assessment] = await db
    .select()
    .from(assessments)
    .where(eq(assessments.id, summary.id))
    .limit(1);
  if (!assessment) throw new AppError("NOT_FOUND", "코딩 테스트를 찾지 못했습니다.");
  const [existing] = await db
    .select()
    .from(attempts)
    .where(and(eq(attempts.assessmentId, assessment.id), eq(attempts.userId, user.id)))
    .limit(1);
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
  return toAttempt(row, assessment, user, 0);
}

export async function getAttemptView(
  db: Db,
  actor: SessionUser | null,
  attemptId: string,
): Promise<AttemptView> {
  const user = requireActor(actor);
  if (!isUuid(attemptId)) throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  const [row] = await db
    .select({ attempt: attempts, assessment: assessments })
    .from(attempts)
    .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .where(eq(attempts.id, attemptId))
    .limit(1);
  if (!row || row.attempt.userId !== user.id)
    throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  // 요약·문제 본문·이 응시의 제출은 서로 기다릴 까닭이 없으므로 함께 읽는다.
  // 문제는 화면에 필요한 열만 고른다(숨은 테스트는 제출할 때 getJudgeCases로 따로 받는다).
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
  const counts = await submissionCounts(
    db,
    problemRows.map((problem) => problem.id),
  );
  const best = bestBySlug(subs);
  return {
    attempt: toAttempt(row.attempt, row.assessment, user, scoreOf(best, problemRows.length)),
    assessment: summary,
    // 코딩 테스트 중에는 단계별 해설과 모범 답안 해설을 내려 주지 않는다.
    problems: problemRows.map((problem) => ({
      ...toDetail(problem, counts),
      steps: [],
      editorial: null,
    })),
    best,
  };
}

export async function finishAttempt(
  db: Db,
  actor: SessionUser | null,
  attemptId: string,
): Promise<Attempt> {
  const user = requireActor(actor, "learner");
  const view = await getAttemptView(db, user, attemptId);
  if (view.attempt.finishedAt) return view.attempt;
  const [row] = await db
    .update(attempts)
    .set({ finishedAt: new Date() })
    .where(and(eq(attempts.id, attemptId), eq(attempts.userId, user.id)))
    .returning();
  if (!row) throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
  return { ...view.attempt, finishedAt: row.finishedAt?.toISOString() ?? null };
}
