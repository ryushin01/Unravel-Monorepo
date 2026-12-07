// 문제를 읽는 서비스입니다(목록, 상세, 채점용 테스트, 내 풀이 상태).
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
import { and, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { problems, submissions } from "../db/schema";
import { AppError, validate } from "../errors";
import { requireActor } from "./auth";

// 문제 표의 한 줄 타입입니다. $inferSelect는 스키마에서 "읽은 줄의 타입"을 뽑아냅니다.
type ProblemRow = typeof problems.$inferSelect;

// 목록에 필요한 열만 고릅니다. 숨은 테스트·해설 같은 큰 jsonb 열을 읽지 않아, 문제가 늘어도 목록·피드·사이트맵이 느려지지 않습니다(1.6.2 부하 측정에서 찾은 병목).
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

// 위에서 고른 열만 가진 줄의 타입입니다.
type SummaryRow = Pick<ProblemRow, keyof typeof summaryColumns>;

// 문제 화면에 필요한 열입니다. 숨은 테스트(큰 입력이 있어 문제 하나에 수백 KB)와 참고 풀이는 읽지 않습니다.
export const detailColumns = {
  ...summaryColumns,
  statement: problems.statement,
  starterCode: problems.starterCode,
  examples: problems.examples,
  steps: problems.steps,
  timeLimitMs: problems.timeLimitMs,
  memoryLimitMb: problems.memoryLimitMb,
  editorial: problems.editorial,
  // 숨은 테스트가 몇 개인지만 DB가 세어 줍니다(jsonb_array_length). 내용을 가져와 세는 것보다 훨씬 가볍습니다.
  hiddenCount: sql<number>`jsonb_array_length(${problems.hiddenTests})::int`,
};

// 위 열을 가진 줄의 타입입니다.
type DetailRow = SummaryRow &
  Pick<
    ProblemRow,
    | "statement"
    | "starterCode"
    | "examples"
    | "steps"
    | "timeLimitMs"
    | "memoryLimitMb"
    | "editorial"
  > & { hiddenCount: number };

// 문제 id마다 제출 수와 정답 수를 담는 표입니다.
type Counts = Map<string, { total: number; accepted: number }>;

// DB의 난이도 숫자를 Level 타입으로 바꿉니다. 범위를 벗어나면 입문으로 봅니다.
function levelOf(value: number): Level {
  return toLevel(value) ?? 1;
}

// 문제마다 제출 수와 정답 수를 셉니다. problemIds를 주면 그 문제들만 셉니다(문제 하나를 볼 때 전체 제출을 훑지 않게).
async function submissionCounts(db: Db, problemIds?: string[]): Promise<Counts> {
  // 빈 목록이면 DB에 묻지 않습니다.
  if (problemIds?.length === 0) return new Map();
  // 한 번의 질의로 문제별 합계를 냅니다. count(*) filter (where …)는 조건에 맞는 줄만 세는 PostgreSQL 문법입니다.
  const rows = await db
    .select({
      problemId: submissions.problemId,
      total: sql<number>`count(*)::int`,
      accepted: sql<number>`count(*) filter (where ${submissions.verdict} = 'accepted')::int`,
    })
    .from(submissions)
    .where(problemIds ? inArray(submissions.problemId, problemIds) : undefined)
    .groupBy(submissions.problemId);
  // [문제 id, 합계] 쌍으로 Map을 만듭니다. id로 바로 찾을 수 있습니다.
  return new Map(
    rows.map((row) => [
      row.problemId,
      { total: Number(row.total), accepted: Number(row.accepted) },
    ]),
  );
}

// DB 줄을 목록용 모양(ProblemSummary)으로 바꿉니다.
export function toSummary(row: SummaryRow, counts: Counts): ProblemSummary {
  const count = counts.get(row.id);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    level: levelOf(row.level),
    tags: row.tags,
    summary: row.summary,
    published: row.published,
    // 제출이 한 건도 없는 문제는 0으로 둡니다.
    acceptedCount: count?.accepted ?? 0,
    submissionCount: count?.total ?? 0,
    // 날짜는 ISO 글자로 바꿉니다. JSON으로 보낼 수 있고, 브라우저와 서버에서 같은 값이 됩니다.
    updatedAt: row.updatedAt.toISOString(),
  };
}

// DB 줄을 학습자용 문제 모양으로 바꿉니다.
export function toDetail(row: DetailRow, counts: Counts): ProblemDetail {
  return {
    ...toSummary(row, counts),
    statement: row.statement,
    starterCode: row.starterCode,
    examples: row.examples,
    steps: row.steps,
    hiddenCount: Number(row.hiddenCount),
    timeLimitMs: row.timeLimitMs,
    memoryLimitMb: row.memoryLimitMb,
    editorial: row.editorial ?? null,
  };
}

// DB 줄을 운영자용 전체 모양으로 바꿉니다(숨은 테스트·참고 풀이 포함).
export function toFull(row: ProblemRow, counts: Counts): ProblemFull {
  return {
    ...toDetail({ ...row, hiddenCount: row.hiddenTests.length }, counts),
    hiddenTests: row.hiddenTests,
    referenceSolution: row.referenceSolution,
  };
}

// 문제가 검색 조건에 맞는지 봅니다.
function matches(summary: ProblemSummary, filter: ProblemFilter): boolean {
  if (filter.level && summary.level !== filter.level) return false;
  if (filter.tag && !summary.tags.includes(filter.tag)) return false;
  // 검색어는 제목·소개·태그·주소 이름을 한데 이어, 대소문자 구분 없이 들어 있는지 봅니다.
  if (filter.q) {
    const q = filter.q.toLowerCase();
    const haystack =
      `${summary.title} ${summary.summary} ${summary.tags.join(" ")} ${summary.slug}`.toLowerCase();
    if (!haystack.includes(q)) return false;
  }
  return true;
}

// 공개된 문제 목록입니다. 난이도 → 제목(가나다) 순으로 정렬합니다.
export async function listProblems(db: Db, filter: unknown = {}): Promise<ProblemSummary[]> {
  // 검색 조건도 밖에서 온 값이라 먼저 확인합니다.
  const parsed = validate(problemFilterSchema, filter);
  // 문제 목록과 제출 합계는 서로 기다릴 필요가 없어 동시에 읽습니다.
  const [rows, counts] = await Promise.all([
    db.select(summaryColumns).from(problems).where(eq(problems.published, true)),
    submissionCounts(db),
  ]);
  // 바꾸고, 거르고, 정렬합니다. 문제 수가 많지 않아 메모리에서 걸러도 충분합니다.
  return rows
    .map((row) => toSummary(row, counts))
    .filter((summary) => matches(summary, parsed))
    .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, "ko"));
}

// "공개된 문제 가운데 주소 이름이 같은 것"이라는 조건입니다. 비공개 문제는 어떤 경로로도 찾을 수 없게 여기서 한 번에 막습니다.
const publishedBySlug = (slug: string) =>
  and(eq(problems.slug, slug), eq(problems.published, true));

// "문제를 찾지 못했습니다" 오류를 만드는 함수입니다.
const notFound = () => new AppError("NOT_FOUND", "문제를 찾지 못했습니다.");

// 제출·노트처럼 문제의 id와 이름, 테스트 수만 필요한 곳에서 씁니다. 테스트 내용은 읽지 않고 개수만 DB에서 셉니다.
export async function findProblemRef(
  db: Db,
  slug: string,
): Promise<{ id: string; slug: string; title: string; caseCount: number }> {
  const [row] = await db
    .select({
      id: problems.id,
      slug: problems.slug,
      title: problems.title,
      caseCount: sql<number>`(jsonb_array_length(${problems.examples}) + jsonb_array_length(${problems.hiddenTests}))::int`,
    })
    .from(problems)
    .where(publishedBySlug(slug))
    .limit(1);
  if (!row) throw notFound();
  return { ...row, caseCount: Number(row.caseCount) };
}

// 문제 하나를 읽습니다. 없거나 비공개면 NOT_FOUND 오류입니다.
export async function getProblem(db: Db, slug: string): Promise<ProblemDetail> {
  const [row] = await db.select(detailColumns).from(problems).where(publishedBySlug(slug)).limit(1);
  if (!row) throw notFound();
  // 이 문제의 제출 합계만 셉니다.
  return toDetail(row, await submissionCounts(db, [row.id]));
}

// 제출 채점에 쓰는 전체 테스트(예시 + 숨은 테스트)입니다.
// 채점을 브라우저 워커에서 하므로 숨은 테스트를 내려 줄 수밖에 없습니다. 그래서 로그인한 사용자에게만, 제출할 때만 줍니다. 결과는 백오피스·기업 화면에서 다시 채점해 확인할 수 있습니다.
export async function getJudgeCases(
  db: Db,
  actor: SessionUser | null,
  slug: string,
): Promise<JudgeCases> {
  // 로그인하지 않았으면 여기서 401 오류가 납니다.
  requireActor(actor);
  const [row] = await db
    .select({
      examples: problems.examples,
      hiddenTests: problems.hiddenTests,
      timeLimitMs: problems.timeLimitMs,
    })
    .from(problems)
    .where(publishedBySlug(slug))
    .limit(1);
  if (!row) throw notFound();
  return { cases: [...row.examples, ...row.hiddenTests], timeLimitMs: row.timeLimitMs };
}

// 문제마다 내 풀이 상태(해결·도전 중)입니다. 로그인하지 않았으면 빈 객체입니다.
export async function problemStatuses(
  db: Db,
  actor: SessionUser | null,
): Promise<Record<string, "solved" | "tried">> {
  if (!actor) return {};
  // 내 제출을 문제별로 묶어, 한 번이라도 정답이면 solved가 true입니다(bool_or).
  const rows = await db
    .select({
      slug: problems.slug,
      solved: sql<boolean>`bool_or(${submissions.verdict} = 'accepted')`,
    })
    .from(submissions)
    .innerJoin(problems, eq(submissions.problemId, problems.id))
    .where(eq(submissions.userId, actor.id))
    .groupBy(problems.slug);
  // [주소 이름, 상태] 쌍을 객체로 바꿉니다.
  return Object.fromEntries(rows.map((row) => [row.slug, row.solved ? "solved" : "tried"]));
}

// 다른 서비스(응시, 백오피스)도 쓰도록 내보냅니다.
export { submissionCounts };
