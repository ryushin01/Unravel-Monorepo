// 백오피스 서비스입니다. 모든 함수가 운영자(admin)인지 먼저 확인합니다.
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

// 하루를 밀리초로 적은 값입니다.
const DAY = 24 * 60 * 60 * 1000;

// 날짜를 "2026-12-08" 같은 글자로 바꿉니다. 한국 시간(UTC+9) 기준 날짜가 되도록 9시간을 더한 뒤 자릅니다.
function dateKey(date: Date): string {
  return new Date(date.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

// 대시보드 숫자입니다. now는 테스트에서 "오늘"을 정해 넣을 수 있게 받습니다.
export async function adminStats(
  db: Db,
  actor: SessionUser | null,
  now = new Date(),
): Promise<AdminStats> {
  // 운영자가 아니면 여기서 오류가 납니다.
  requireActor(actor, "admin");
  // 네 질의를 동시에 보냅니다. 필요한 열만 읽습니다.
  const [userRows, problemRows, subRows, assessmentCount] = await Promise.all([
    db.select({ role: users.role }).from(users),
    db.select({ published: problems.published }).from(problems),
    db.select({ verdict: submissions.verdict, createdAt: submissions.createdAt }).from(submissions),
    db.select({ count: sql<number>`count(*)::int` }).from(assessments),
  ]);
  // 오늘까지 14일의 날짜 글자를 만듭니다(오래된 날부터).
  const days = Array.from({ length: 14 }, (_, i) =>
    dateKey(new Date(now.getTime() - (13 - i) * DAY)),
  );
  // 제출을 한 번만 훑어 전체 정답 수와 날짜별 수를 함께 셉니다.
  const perDay = new Map(days.map((date) => [date, { submissions: 0, accepted: 0 }]));
  let accepted = 0;
  for (const submission of subRows) {
    const isAccepted = submission.verdict === "accepted";
    if (isAccepted) accepted += 1;
    // 최근 14일 밖의 제출은 날짜별 표에 넣지 않습니다.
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
    // 정답률은 소수 한 자리까지 냅니다. 제출이 없으면 0입니다.
    acceptedRate: subRows.length ? Math.round((accepted / subRows.length) * 1000) / 10 : 0,
    assessments: Number(assessmentCount[0]?.count ?? 0),
    recentDays,
  };
}

// 비공개까지 포함한 모든 문제입니다(난이도 → 제목 순).
export async function adminListProblems(
  db: Db,
  actor: SessionUser | null,
): Promise<ProblemSummary[]> {
  requireActor(actor, "admin");
  // 문제 목록과 문제별 제출 수를 동시에 읽습니다.
  const [rows, counts] = await Promise.all([
    db.select(summaryColumns).from(problems).orderBy(asc(problems.level), asc(problems.title)),
    submissionCounts(db),
  ]);
  return rows.map((row) => toSummary(row, counts));
}

// 문제 하나를 숨은 테스트와 참고 풀이까지 읽습니다.
export async function adminGetProblem(
  db: Db,
  actor: SessionUser | null,
  id: string,
): Promise<ProblemFull> {
  requireActor(actor, "admin");
  // UUID 모양이 아니면 DB에 묻지 않습니다.
  if (!isUuid(id)) throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  const [row] = await db.select().from(problems).where(eq(problems.id, id)).limit(1);
  if (!row) throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  return toFull(row, await submissionCounts(db, [row.id]));
}

// 문제를 새로 만들거나 고칩니다. id가 있으면 고치기, 없으면 만들기입니다.
export async function adminSaveProblem(
  db: Db,
  actor: SessionUser | null,
  input: unknown,
): Promise<ProblemFull> {
  requireActor(actor, "admin");
  // 입력을 확인하고 id와 나머지 값을 나눕니다.
  const { id, ...values } = validate(problemInputSchema, input);
  // 주소 이름(slug)이 다른 문제와 겹치는지 봅니다. 고칠 때는 자기 자신을 빼고 찾습니다.
  const [dup] = await db
    .select({ id: problems.id })
    .from(problems)
    .where(
      id
        ? and(eq(problems.slug, values.slug), ne(problems.id, id))
        : eq(problems.slug, values.slug),
    )
    .limit(1);
  // 겹치면 칸별 오류와 함께 돌려줘, 폼이 주소 이름 칸에 문구를 보여 줍니다.
  if (dup)
    throw new AppError("CONFLICT", "이미 쓰는 주소 이름입니다.", {
      slug: "이미 쓰는 주소 이름입니다.",
    });

  const now = new Date();
  // id가 있으면 그 줄을 고치고, 없으면 새 줄을 넣습니다.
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

// 모든 계정입니다. 계정마다 제출 수를 함께 셉니다.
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
      // 괄호 안의 select는 줄마다 "이 사용자의 제출 수"를 세는 부분 질의입니다.
      submissionCount: sql<number>`(select count(*)::int from ${submissions} where ${submissions.userId} = ${users.id})`,
    })
    .from(users)
    // 회사가 없는 계정(학습자·운영자)도 빠지지 않게 leftJoin으로 붙입니다.
    .leftJoin(companies, eq(users.companyId, companies.id))
    .orderBy(asc(users.createdAt), asc(users.email));
  return rows.map((row) => ({
    ...row,
    companyName: row.companyName ?? null,
    createdAt: row.createdAt.toISOString(),
    submissionCount: Number(row.submissionCount),
  }));
}

// 최근 제출입니다(기본 30일, 100건까지).
export async function adminListSubmissions(
  db: Db,
  actor: SessionUser | null,
  { days = 30 }: { days?: number } = {},
): Promise<SubmissionDetail[]> {
  requireActor(actor, "admin");
  // 지금부터 days일 전 이후의 제출만 최신순으로 읽습니다.
  return querySubmissions(db, gte(submissions.createdAt, new Date(Date.now() - days * DAY)), 100);
}
