// 제출과 학습 노트 서비스입니다.
import {
  LEVELS,
  type LearnerStats,
  NOTE_TEXT_LIMIT,
  type Note,
  plainText,
  richDocSchema,
  type SessionUser,
  type Submission,
  type SubmissionDetail,
  submissionInputSchema,
  summarize,
} from "@unravel/domain";
import { and, desc, eq, type SQL, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import {
  assessmentProblems,
  assessments,
  attempts,
  notes,
  problems,
  submissions,
  users,
} from "../db/schema";
import { AppError, validate } from "../errors";
import { requireActor } from "./auth";
import { findProblemRef } from "./problems";
import { isUuid } from "./uuid";

// 응시 마감 시각을 구합니다(시작 시각 + 응시 시간).
export function deadlineOf(startedAt: Date, durationMinutes: number): Date {
  // 분을 밀리초로 바꿔(1분 = 60,000ms) 시작 시각에 더합니다.
  return new Date(startedAt.getTime() + durationMinutes * 60_000);
}

// 제출을 기록합니다. 채점은 브라우저에서 했지만, 판정(정답·오답)은 서버가 사례별 결과에서 다시 계산합니다.
export async function createSubmission(
  db: Db,
  actor: SessionUser | null,
  input: unknown,
): Promise<Submission> {
  // 학습자만 제출할 수 있습니다.
  const user = requireActor(actor, "learner");
  // 입력을 확인합니다.
  const parsed = validate(submissionInputSchema, input);
  // 문제의 id와 테스트 수만 읽습니다.
  const problem = await findProblemRef(db, parsed.problemSlug);
  // 보낸 결과 수가 테스트 수와 다르면 받지 않습니다(일부만 실행하고 "다 맞았다"고 보내는 것을 막습니다).
  if (parsed.results.length !== problem.caseCount) {
    throw new AppError("VALIDATION", "채점 결과 수가 테스트 수와 다릅니다. 다시 제출해 주세요.");
  }

  // 코딩 테스트 응시 중의 제출이면 몇 가지를 더 확인합니다.
  if (parsed.attemptId) {
    const [row] = await db
      .select({ attempt: attempts, assessment: assessments })
      .from(attempts)
      .innerJoin(assessments, eq(attempts.assessmentId, assessments.id))
      .where(eq(attempts.id, parsed.attemptId))
      .limit(1);
    // 남의 응시에는 제출할 수 없습니다. 없는 것과 같은 문구로 답해, 응시가 있는지조차 알려 주지 않습니다.
    if (!row || row.attempt.userId !== user.id)
      throw new AppError("NOT_FOUND", "응시 기록을 찾지 못했습니다.");
    // 이미 마친 응시에는 제출할 수 없습니다.
    if (row.attempt.finishedAt)
      throw new AppError("CONFLICT", "이미 제출을 마친 코딩 테스트입니다.");
    // 시간이 끝났는지는 서버 시각으로 확인합니다. 브라우저의 타이머는 안내일 뿐입니다.
    if (Date.now() > deadlineOf(row.attempt.startedAt, row.assessment.durationMinutes).getTime()) {
      throw new AppError("CONFLICT", "응시 시간이 끝났습니다.");
    }
    // 그 코딩 테스트에 출제된 문제인지 확인합니다.
    const [included] = await db
      .select()
      .from(assessmentProblems)
      .where(
        and(
          eq(assessmentProblems.assessmentId, row.assessment.id),
          eq(assessmentProblems.problemId, problem.id),
        ),
      )
      .limit(1);
    // 출제되지 않은 문제의 제출이 응시 점수에 섞이지 않게 막습니다.
    if (!included) throw new AppError("VALIDATION", "이 코딩 테스트에 없는 문제입니다.");
  }

  // 사례별 결과에서 판정과 통과 수를 계산합니다. 브라우저가 보낸 판정은 받지도 않습니다.
  const summary = summarize(parsed.results);
  const [inserted] = await db
    .insert(submissions)
    .values({
      userId: user.id,
      problemId: problem.id,
      attemptId: parsed.attemptId ?? null,
      code: parsed.code,
      verdict: summary.verdict,
      passed: summary.passed,
      total: summary.total,
      durationMs: summary.durationMs,
      // 사례별 결과도 함께 남겨 제출 상세 화면에서 다시 보여 줍니다.
      results: parsed.results,
    })
    .returning();
  // 저장에 실패하면(일어나면 안 되는 일) 일반 오류로 던집니다.
  if (!inserted) throw new Error("제출을 저장하지 못했습니다.");
  // 화면에 돌려줄 모양으로 바꿉니다.
  return {
    id: inserted.id,
    problemSlug: problem.slug,
    problemTitle: problem.title,
    userName: user.name,
    verdict: inserted.verdict,
    passed: inserted.passed,
    total: inserted.total,
    durationMs: inserted.durationMs,
    createdAt: inserted.createdAt.toISOString(),
    attemptId: inserted.attemptId,
  };
}

// 제출 목록에서 읽을 열입니다. 문제 제목과 사용자 이름을 함께 가져옵니다.
const submissionColumns = {
  id: submissions.id,
  problemSlug: problems.slug,
  problemTitle: problems.title,
  userName: users.name,
  verdict: submissions.verdict,
  passed: submissions.passed,
  total: submissions.total,
  durationMs: submissions.durationMs,
  createdAt: submissions.createdAt,
  attemptId: submissions.attemptId,
  code: submissions.code,
};

// 조건에 맞는 제출을 최신순으로 읽습니다. 여러 서비스가 같이 씁니다.
export async function querySubmissions(
  db: Db,
  where: SQL | undefined,
  limit: number,
): Promise<SubmissionDetail[]> {
  const rows = await db
    .select(submissionColumns)
    .from(submissions)
    .innerJoin(problems, eq(submissions.problemId, problems.id))
    .innerJoin(users, eq(submissions.userId, users.id))
    .where(where)
    .orderBy(desc(submissions.createdAt))
    .limit(limit);
  // 날짜를 ISO 글자로 바꿉니다.
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

// 목록용으로 코드를 떼어 냅니다.
const withoutCode = ({ code: _code, ...rest }: SubmissionDetail): Submission => rest;

// 내 제출 기록입니다(최근 50건, 코드 제외). problemSlug를 주면 그 문제만 봅니다.
export async function listMySubmissions(
  db: Db,
  actor: SessionUser | null,
  problemSlug?: string,
): Promise<Submission[]> {
  const user = requireActor(actor);
  // 조건을 배열에 모았다가 and(...)로 묶습니다. 조건이 늘어도 한 줄만 더하면 됩니다.
  const filters = [eq(submissions.userId, user.id)];
  if (problemSlug) filters.push(eq(problems.slug, problemSlug));
  return (await querySubmissions(db, and(...filters), 50)).map(withoutCode);
}

// 제출 하나를 코드까지 봅니다. 볼 수 있는 사람은 본인, 운영자, 그 응시가 속한 코딩 테스트의 회사입니다.
export async function getSubmission(
  db: Db,
  actor: SessionUser | null,
  id: string,
): Promise<SubmissionDetail> {
  const user = requireActor(actor);
  // UUID 모양이 아니면 DB에 묻지 않고 "없음"으로 답합니다.
  if (!isUuid(id)) throw new AppError("NOT_FOUND", "제출을 찾지 못했습니다.");
  // 먼저 "누구의 제출이고 어느 회사의 응시인지"만 읽어 권한을 확인합니다.
  const [row] = await db
    .select({ userId: submissions.userId, companyId: assessments.companyId })
    .from(submissions)
    .leftJoin(attempts, eq(submissions.attemptId, attempts.id))
    .leftJoin(assessments, eq(attempts.assessmentId, assessments.id))
    .where(eq(submissions.id, id))
    .limit(1);
  // 본인이거나, 운영자이거나, 그 코딩 테스트를 연 회사의 담당자여야 합니다.
  const allowed =
    row &&
    (row.userId === user.id ||
      user.role === "admin" ||
      (user.role === "company" && row.companyId === user.companyId));
  // 권한이 없을 때도 "없음"으로 답합니다. 그런 제출이 있다는 사실을 알려 주지 않습니다.
  if (!allowed) throw new AppError("NOT_FOUND", "제출을 찾지 못했습니다.");
  const [detail] = await querySubmissions(db, eq(submissions.id, id), 1);
  if (!detail) throw new AppError("NOT_FOUND", "제출을 찾지 못했습니다.");
  return detail;
}

// 학습자의 통계입니다.
export async function getLearnerStats(db: Db, actor: SessionUser | null): Promise<LearnerStats> {
  const user = requireActor(actor);
  // 공개 문제 목록과 내 제출 합계는 서로 기다릴 필요가 없어 동시에 읽습니다.
  const [published, rows] = await Promise.all([
    db
      .select({ id: problems.id, level: problems.level })
      .from(problems)
      .where(eq(problems.published, true)),
    db
      .select({
        problemId: submissions.problemId,
        // 그 문제의 제출 중 하나라도 정답이면 참입니다.
        solved: sql<boolean>`bool_or(${submissions.verdict} = 'accepted')`,
        count: sql<number>`count(*)::int`,
      })
      .from(submissions)
      .where(eq(submissions.userId, user.id))
      .groupBy(submissions.problemId),
  ]);
  // 내가 해결한 문제의 id 모음입니다.
  const solvedIds = new Set(rows.filter((r) => r.solved).map((r) => r.problemId));
  // 난이도마다 전체 수와 해결 수를 셀 표를 0으로 채워 준비합니다.
  const perLevel = new Map<number, { total: number; solved: number }>(
    LEVELS.map((level) => [level, { total: 0, solved: 0 }]),
  );
  // 공개 문제를 한 번만 훑어 셉니다.
  for (const problem of published) {
    const tally = perLevel.get(problem.level);
    // LEVELS에 없는 난이도는 세지 않습니다.
    if (!tally) continue;
    tally.total += 1;
    if (solvedIds.has(problem.id)) tally.solved += 1;
  }
  return {
    solved: solvedIds.size,
    attempted: rows.length,
    // 문제별 제출 수를 모두 더한 전체 제출 수입니다.
    submissions: rows.reduce((sum, r) => sum + Number(r.count), 0),
    totalProblems: published.length,
    byLevel: LEVELS.map((level) => ({
      level,
      total: perLevel.get(level)?.total ?? 0,
      solved: perLevel.get(level)?.solved ?? 0,
    })),
  };
}

// 학습 노트를 읽습니다. 아직 없으면 빈 문서를 돌려줍니다.
export async function getNote(db: Db, actor: SessionUser | null, slug: string): Promise<Note> {
  const user = requireActor(actor);
  const problem = await findProblemRef(db, slug);
  const [row] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.userId, user.id), eq(notes.problemId, problem.id)))
    .limit(1);
  return row
    ? { body: row.body, updatedAt: row.updatedAt.toISOString() }
    // 저장한 적이 없으면 빈 문단 하나짜리 문서를 돌려주고, 저장 시각은 비워 둡니다.
    : { body: { type: "doc", content: [{ type: "paragraph" }] }, updatedAt: null };
}

// 학습 노트를 저장합니다.
export async function saveNote(
  db: Db,
  actor: SessionUser | null,
  slug: string,
  body: unknown,
): Promise<Note> {
  const user = requireActor(actor);
  // 허용한 모양(Tiptap JSON)인지 확인합니다. 모르는 노드가 섞여 있으면 받지 않습니다.
  const parsed = validate(richDocSchema, body);
  // 꾸밈을 뺀 글자 수로 길이를 봅니다.
  if (plainText(parsed).length > NOTE_TEXT_LIMIT) {
    throw new AppError(
      "VALIDATION",
      `노트는 ${NOTE_TEXT_LIMIT.toLocaleString("ko-KR")}자까지 저장할 수 있습니다.`,
    );
  }
  const problem = await findProblemRef(db, slug);
  const now = new Date();
  // 있으면 고치고 없으면 넣습니다(upsert). onConflictDoUpdate는 "기본 키가 겹치면 그 줄을 고쳐라"는 뜻입니다.
  await db
    .insert(notes)
    .values({ userId: user.id, problemId: problem.id, body: parsed, updatedAt: now })
    .onConflictDoUpdate({
      target: [notes.userId, notes.problemId],
      set: { body: parsed, updatedAt: now },
    });
  return { body: parsed, updatedAt: now.toISOString() };
}
