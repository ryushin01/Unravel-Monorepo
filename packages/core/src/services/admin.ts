import {
  type AdminStats,
  type ProblemFull,
  type ProblemSummary,
  problemInputSchema,
  type SessionUser,
  type SubmissionDetail,
  type UserRow,
} from "@unravel/domain";
import { and, asc, eq, gte, ne, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { assessments, companies, problems, submissions, users } from "../db/schema";
import { AppError, validate } from "../errors";
import { requireActor } from "./auth";
import { submissionCounts, summaryColumns, toFull, toSummary } from "./problems";
import { querySubmissions } from "./submissions";
import { isUuid } from "./uuid";

const DAY = 24 * 60 * 60 * 1000;

function dateKey(date: Date): string {
  // 한국 시간 기준 날짜
  return new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export async function adminStats(
  db: Db,
  actor: SessionUser | null,
  now = new Date(),
): Promise<AdminStats> {
  requireActor(actor, "admin");
  const [userRows, problemRows, subRows, assessmentCount] = await Promise.all([
    db.select({ role: users.role }).from(users),
    db.select({ published: problems.published }).from(problems),
    db.select({ verdict: submissions.verdict, createdAt: submissions.createdAt }).from(submissions),
    db.select({ count: sql<number>`count(*)::int` }).from(assessments),
  ]);
  const days = Array.from({ length: 14 }, (_, i) =>
    dateKey(new Date(now.getTime() - (13 - i) * DAY)),
  );
  // 제출을 한 번만 훑어 전체 정답 수와 날짜별 수를 함께 센다(전에는 날마다 전체를 다시 훑었다).
  const perDay = new Map(days.map((date) => [date, { submissions: 0, accepted: 0 }]));
  let accepted = 0;
  for (const submission of subRows) {
    const isAccepted = submission.verdict === "accepted";
    if (isAccepted) accepted += 1;
    const day = perDay.get(dateKey(submission.createdAt));
    if (!day) continue;
    day.submissions += 1;
    if (isAccepted) day.accepted += 1;
  }
  const recentDays = days.map((date) => ({
    date,
    submissions: perDay.get(date)?.submissions ?? 0,
    accepted: perDay.get(date)?.accepted ?? 0,
  }));
  return {
    users: userRows.length,
    learners: userRows.filter((u) => u.role === "learner").length,
    companies: userRows.filter((u) => u.role === "company").length,
    problems: problemRows.length,
    published: problemRows.filter((p) => p.published).length,
    submissions: subRows.length,
    acceptedRate: subRows.length ? Math.round((accepted / subRows.length) * 1000) / 10 : 0,
    assessments: Number(assessmentCount[0]?.count ?? 0),
    recentDays,
  };
}

export async function adminListProblems(
  db: Db,
  actor: SessionUser | null,
): Promise<ProblemSummary[]> {
  requireActor(actor, "admin");
  const [rows, counts] = await Promise.all([
    db.select(summaryColumns).from(problems).orderBy(asc(problems.level), asc(problems.title)),
    submissionCounts(db),
  ]);
  return rows.map((row) => toSummary(row, counts));
}

export async function adminGetProblem(
  db: Db,
  actor: SessionUser | null,
  id: string,
): Promise<ProblemFull> {
  requireActor(actor, "admin");
  if (!isUuid(id)) throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  const [row] = await db.select().from(problems).where(eq(problems.id, id)).limit(1);
  if (!row) throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  return toFull(row, await submissionCounts(db, [row.id]));
}

/** 문제를 새로 만들거나 고친다. 주소 이름(slug)은 겹칠 수 없다. */
export async function adminSaveProblem(
  db: Db,
  actor: SessionUser | null,
  input: unknown,
): Promise<ProblemFull> {
  requireActor(actor, "admin");
  const { id, ...values } = validate(problemInputSchema, input);
  const [dup] = await db
    .select({ id: problems.id })
    .from(problems)
    .where(
      id
        ? and(eq(problems.slug, values.slug), ne(problems.id, id))
        : eq(problems.slug, values.slug),
    )
    .limit(1);
  if (dup)
    throw new AppError("CONFLICT", "이미 쓰는 주소 이름입니다.", {
      slug: "이미 쓰는 주소 이름입니다.",
    });

  const now = new Date();
  const [row] = id
    ? await db
        .update(problems)
        .set({ ...values, updatedAt: now })
        .where(eq(problems.id, id))
        .returning()
    : await db
        .insert(problems)
        .values({ ...values, updatedAt: now })
        .returning();
  if (!row) throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  return toFull(row, await submissionCounts(db, [row.id]));
}

export async function adminListUsers(db: Db, actor: SessionUser | null): Promise<UserRow[]> {
  requireActor(actor, "admin");
  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      companyId: users.companyId,
      companyName: companies.name,
      createdAt: users.createdAt,
      submissionCount: sql<number>`(select count(*)::int from ${submissions} where ${submissions.userId} = ${users.id})`,
    })
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .orderBy(asc(users.createdAt), asc(users.email));
  return rows.map((row) => ({
    ...row,
    companyName: row.companyName ?? null,
    createdAt: row.createdAt.toISOString(),
    submissionCount: Number(row.submissionCount),
  }));
}

export async function adminListSubmissions(
  db: Db,
  actor: SessionUser | null,
  { days = 30 }: { days?: number } = {},
): Promise<SubmissionDetail[]> {
  requireActor(actor, "admin");
  return querySubmissions(db, gte(submissions.createdAt, new Date(Date.now() - days * DAY)), 100);
}
