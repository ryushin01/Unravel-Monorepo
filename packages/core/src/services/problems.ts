import {
  type JudgeCases,
  type Level,
  type ProblemDetail,
  type ProblemFilter,
  type ProblemFull,
  type ProblemSummary,
  problemFilterSchema,
  type SessionUser,
  toLevel,
} from "@unravel/domain";
import { and, eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { problems, submissions } from "../db/schema";
import { AppError, validate } from "../errors";
import { requireActor } from "./auth";

type ProblemRow = typeof problems.$inferSelect;

/**
 * 목록에 필요한 열만 고른다. 숨은 테스트·해설 같은 큰 jsonb 열을 읽지 않아, 큰 입력이 많은 문제가 늘어도
 * 목록·피드·사이트맵이 느려지지 않는다(1.6.2 부하 측정에서 찾은 병목).
 */
export const summaryColumns = {
  id: problems.id,
  slug: problems.slug,
  title: problems.title,
  level: problems.level,
  tags: problems.tags,
  summary: problems.summary,
  published: problems.published,
  updatedAt: problems.updatedAt,
};

type SummaryRow = Pick<ProblemRow, keyof typeof summaryColumns>;

/** DB 값이 범위를 벗어나면 입문으로 본다. */
function levelOf(value: number): Level {
  return toLevel(value) ?? 1;
}

async function submissionCounts(db: Db): Promise<Map<string, { total: number; accepted: number }>> {
  const rows = await db
    .select({
      problemId: submissions.problemId,
      total: sql<number>`count(*)::int`,
      accepted: sql<number>`count(*) filter (where ${submissions.verdict} = 'accepted')::int`,
    })
    .from(submissions)
    .groupBy(submissions.problemId);
  return new Map(
    rows.map((row) => [
      row.problemId,
      { total: Number(row.total), accepted: Number(row.accepted) },
    ]),
  );
}

export function toSummary(
  row: SummaryRow,
  counts: Map<string, { total: number; accepted: number }>,
): ProblemSummary {
  const count = counts.get(row.id);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    level: levelOf(row.level),
    tags: row.tags,
    summary: row.summary,
    published: row.published,
    acceptedCount: count?.accepted ?? 0,
    submissionCount: count?.total ?? 0,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export function toDetail(
  row: ProblemRow,
  counts: Map<string, { total: number; accepted: number }>,
): ProblemDetail {
  return {
    ...toSummary(row, counts),
    statement: row.statement,
    starterCode: row.starterCode,
    examples: row.examples,
    steps: row.steps,
    hiddenCount: row.hiddenTests.length,
    timeLimitMs: row.timeLimitMs,
    memoryLimitMb: row.memoryLimitMb,
    editorial: row.editorial ?? null,
  };
}

export function toFull(
  row: ProblemRow,
  counts: Map<string, { total: number; accepted: number }>,
): ProblemFull {
  return {
    ...toDetail(row, counts),
    hiddenTests: row.hiddenTests,
    referenceSolution: row.referenceSolution,
  };
}

function matches(summary: ProblemSummary, filter: ProblemFilter): boolean {
  if (filter.level && summary.level !== filter.level) return false;
  if (filter.tag && !summary.tags.includes(filter.tag)) return false;
  if (filter.q) {
    const q = filter.q.toLowerCase();
    const haystack =
      `${summary.title} ${summary.summary} ${summary.tags.join(" ")} ${summary.slug}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

/** 공개된 문제 목록. 난이도 → 제목 순 */
export async function listProblems(db: Db, filter: unknown = {}): Promise<ProblemSummary[]> {
  const parsed = validate(problemFilterSchema, filter);
  const [rows, counts] = await Promise.all([
    db.select(summaryColumns).from(problems).where(eq(problems.published, true)),
    submissionCounts(db),
  ]);
  return rows
    .map((row) => toSummary(row, counts))
    .filter((summary) => matches(summary, parsed))
    .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, "ko"));
}

export async function findProblemRow(
  db: Db,
  slug: string,
  { includeDraft = false } = {},
): Promise<ProblemRow> {
  const [row] = await db.select().from(problems).where(eq(problems.slug, slug)).limit(1);
  if (!row || (!row.published && !includeDraft))
    throw new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");
  return row;
}

export async function getProblem(db: Db, slug: string): Promise<ProblemDetail> {
  const row = await findProblemRow(db, slug);
  return toDetail(row, await submissionCounts(db));
}

/**
 * 제출 채점에 쓰는 전체 테스트(예시 + 숨은 테스트). 채점은 브라우저 워커에서 하므로 로그인한 사용자에게만,
 * 제출할 때만 내려 준다. 결과는 백오피스·기업 화면에서 다시 채점해 확인할 수 있다.
 */
export async function getJudgeCases(
  db: Db,
  actor: SessionUser | null,
  slug: string,
): Promise<JudgeCases> {
  requireActor(actor);
  const row = await findProblemRow(db, slug);
  return { cases: [...row.examples, ...row.hiddenTests], timeLimitMs: row.timeLimitMs };
}

export async function problemStatuses(
  db: Db,
  actor: SessionUser | null,
): Promise<Record<string, "solved" | "tried">> {
  if (!actor) return {};
  const rows = await db
    .select({
      slug: problems.slug,
      solved: sql<boolean>`bool_or(${submissions.verdict} = 'accepted')`,
    })
    .from(submissions)
    .innerJoin(problems, eq(submissions.problemId, problems.id))
    .where(and(eq(submissions.userId, actor.id)))
    .groupBy(problems.slug);
  return Object.fromEntries(rows.map((row) => [row.slug, row.solved ? "solved" : "tried"]));
}

export { submissionCounts };
