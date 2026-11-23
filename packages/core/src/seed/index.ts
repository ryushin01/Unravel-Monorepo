import { type CaseResult, summarize } from "@unravel/domain";
import { hashPassword } from "../auth/password";
import type { Db } from "../db/client";
import {
  assessmentProblems,
  assessments,
  attempts,
  companies,
  notes,
  problems,
  submissions,
  users,
} from "../db/schema";
import { seedId } from "./ids";
import { draftProblem, seedProblems } from "./problems";

export { draftProblem, seedProblems } from "./problems";

/** 시드 계정. 로컬 개발·테스트용 비밀번호이며, 공개 데모는 비밀번호 없이 둘러보기 버튼으로 들어간다. */
export const SEED_PASSWORD = "unravel1234";

export const seedAccounts = {
  learner: { email: "learner@unravel.dev", name: "한결" },
  learner2: { email: "dain@unravel.dev", name: "다인" },
  learner3: { email: "minho@unravel.dev", name: "민호" },
  company: { email: "hiring@byeolbit.example", name: "별빛랩 채용팀" },
  admin: { email: "ops@unravel.dev", name: "운영팀 서윤" },
} as const;

export const DEMO_INVITE_CODE = "BYEOL1";

const DAY = 24 * 60 * 60 * 1000;

/**
 * 문제의 생성·수정 시각. 시드 시각(now)이 아니라 고정 날짜를 쓴다. 서버리스 인스턴스마다 따로 시드해도 같은 값이어야
 * RSS 피드의 `pubDate`와 사이트맵의 `lastmod`가 요청마다 바뀌지 않는다.
 */
const PROBLEMS_START = Date.UTC(2026, 10, 1);

function problemDates(index: number): { createdAt: Date; updatedAt: Date } {
  const at = new Date(PROBLEMS_START + index * DAY);
  return { createdAt: at, updatedAt: at };
}

function passedResults(total: number, passed: number): CaseResult[] {
  return Array.from({ length: total }, (_, i) => ({
    status: i < passed ? "passed" : "failed",
    actual: i < passed ? undefined : "0",
    durationMs: 1,
    logs: [],
  }));
}

/** 빈 DB에 데모 데이터를 넣는다. 날짜는 지금을 기준으로 지난 14일에 흩어 둔다. */
export async function seedDatabase(db: Db, now = new Date()): Promise<void> {
  const passwordHash = await hashPassword(SEED_PASSWORD);

  const [company] = await db
    .insert(companies)
    .values({ id: seedId("company:별빛랩"), name: "별빛랩" })
    .returning();
  if (!company) throw new Error("시드: 회사를 만들지 못했습니다.");

  const userRows = await db
    .insert(users)
    .values([
      {
        id: seedId(`user:${seedAccounts.learner.email}`),
        ...seedAccounts.learner,
        role: "learner",
        passwordHash,
      },
      {
        id: seedId(`user:${seedAccounts.learner2.email}`),
        ...seedAccounts.learner2,
        role: "learner",
        passwordHash,
      },
      {
        id: seedId(`user:${seedAccounts.learner3.email}`),
        ...seedAccounts.learner3,
        role: "learner",
        passwordHash,
      },
      {
        id: seedId(`user:${seedAccounts.company.email}`),
        ...seedAccounts.company,
        role: "company",
        companyId: company.id,
        passwordHash,
      },
      {
        id: seedId(`user:${seedAccounts.admin.email}`),
        ...seedAccounts.admin,
        role: "admin",
        passwordHash,
      },
    ])
    .returning();
  const byEmail = new Map(userRows.map((u) => [u.email, u]));
  const learner = byEmail.get(seedAccounts.learner.email);
  const learner2 = byEmail.get(seedAccounts.learner2.email);
  const learner3 = byEmail.get(seedAccounts.learner3.email);
  if (!learner || !learner2 || !learner3) throw new Error("시드: 사용자를 만들지 못했습니다.");

  const problemRows = await db
    .insert(problems)
    .values([
      ...seedProblems.map((problem, index) => ({
        id: seedId(`problem:${problem.slug}`),
        ...problem,
        published: true,
        ...problemDates(index),
      })),
      {
        id: seedId(`problem:${draftProblem.slug}`),
        ...draftProblem,
        published: false,
        ...problemDates(seedProblems.length),
      },
    ])
    .returning();
  const bySlug = new Map(problemRows.map((row) => [row.slug, row]));
  const problemOf = (slug: string) => {
    const row = bySlug.get(slug);
    if (!row) throw new Error(`시드: 문제 ${slug}가 없습니다.`);
    return row;
  };

  // 학습 기록: (사용자, 문제, 며칠 전, 통과 수)
  const history: [typeof learner, string, number, number][] = [
    [learner, "long-threads", 13, 7],
    [learner, "count-knots", 12, 5],
    [learner, "count-knots", 12, 7],
    [learner, "spool-ranking", 10, 7],
    [learner, "balanced-stitches", 8, 6],
    [learner, "balanced-stitches", 7, 9],
    [learner, "loom-window", 5, 8],
    [learner, "unbroken-thread", 3, 4],
    [learner2, "long-threads", 11, 7],
    [learner2, "tangled-pairs", 9, 9],
    [learner2, "knot-stairs", 6, 3],
    [learner2, "knot-stairs", 6, 8],
    [learner2, "untie-order", 2, 9],
    [learner3, "long-threads", 4, 5],
    [learner3, "count-knots", 1, 7],
    [learner3, "merge-spools", 0, 2],
  ];
  await db.insert(submissions).values(
    history.map(([user, slug, daysAgo, passed]) => {
      const problem = problemOf(slug);
      const total = problem.examples.length + problem.hiddenTests.length;
      const results = passedResults(total, Math.min(passed, total));
      const summary = summarize(results);
      return {
        userId: user.id,
        problemId: problem.id,
        code: summary.verdict === "accepted" ? problem.referenceSolution : problem.starterCode,
        verdict: summary.verdict,
        passed: summary.passed,
        total: summary.total,
        durationMs: 3 + passed,
        results,
        createdAt: new Date(now.getTime() - daysAgo * DAY - (passed % 5) * 3_600_000),
      };
    }),
  );

  await db.insert(notes).values({
    userId: learner.id,
    problemId: problemOf("balanced-stitches").id,
    body: {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [{ type: "text", text: "닫는 괄호가 나오면 스택 맨 위와 짝을 비교한다." }],
        },
        {
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [{ type: "text", text: "끝나고 스택이 비었는지 꼭 확인" }],
                },
              ],
            },
          ],
        },
      ],
    },
  });

  // 기업 코딩 테스트: 진행 중 하나(초대 코드 공개), 마감 하나
  const [openTest, closedTest] = await db
    .insert(assessments)
    .values([
      {
        id: seedId(`assessment:${DEMO_INVITE_CODE}`),
        companyId: company.id,
        title: "2027 상반기 프론트엔드 신입 코딩 테스트",
        description:
          "문제 3개, 60분. 브라우저에서 바로 풀고 제출합니다. 제출할 때마다 가장 좋은 결과가 점수에 반영됩니다.",
        durationMinutes: 60,
        inviteCode: DEMO_INVITE_CODE,
        status: "open",
        createdAt: new Date(now.getTime() - 4 * DAY),
      },
      {
        id: seedId("assessment:STAR26"),
        companyId: company.id,
        title: "2026 하반기 인턴 사전 과제",
        description: "문제 2개, 40분.",
        durationMinutes: 40,
        inviteCode: "STAR26",
        status: "closed",
        createdAt: new Date(now.getTime() - 40 * DAY),
      },
    ])
    .returning();
  if (!openTest || !closedTest) throw new Error("시드: 코딩 테스트를 만들지 못했습니다.");

  const openSlugs = ["count-knots", "loom-window", "untie-order"];
  const closedSlugs = ["long-threads", "balanced-stitches"];
  await db.insert(assessmentProblems).values([
    ...openSlugs.map((slug, position) => ({
      assessmentId: openTest.id,
      problemId: problemOf(slug).id,
      position,
    })),
    ...closedSlugs.map((slug, position) => ({
      assessmentId: closedTest.id,
      problemId: problemOf(slug).id,
      position,
    })),
  ]);

  // 지원자 두 명이 이미 응시를 마친 상태
  const attemptRows = await db
    .insert(attempts)
    .values([
      {
        id: seedId(`attempt:${DEMO_INVITE_CODE}:${seedAccounts.learner2.email}`),
        assessmentId: openTest.id,
        userId: learner2.id,
        startedAt: new Date(now.getTime() - 2 * DAY),
        finishedAt: new Date(now.getTime() - 2 * DAY + 48 * 60_000),
      },
      {
        id: seedId(`attempt:${DEMO_INVITE_CODE}:${seedAccounts.learner3.email}`),
        assessmentId: openTest.id,
        userId: learner3.id,
        startedAt: new Date(now.getTime() - DAY),
        finishedAt: new Date(now.getTime() - DAY + 59 * 60_000),
      },
    ])
    .returning();
  const attemptSubs: [number, string, number][] = [
    [0, "count-knots", 7],
    [0, "loom-window", 8],
    [0, "untie-order", 6],
    [1, "count-knots", 7],
    [1, "loom-window", 3],
  ];
  await db.insert(submissions).values(
    attemptSubs.map(([index, slug, passed]) => {
      const attempt = attemptRows[index];
      if (!attempt) throw new Error("시드: 응시 기록이 없습니다.");
      const problem = problemOf(slug);
      const total = problem.examples.length + problem.hiddenTests.length;
      const results = passedResults(total, Math.min(passed, total));
      const summary = summarize(results);
      return {
        userId: attempt.userId,
        problemId: problem.id,
        attemptId: attempt.id,
        code: summary.verdict === "accepted" ? problem.referenceSolution : problem.starterCode,
        verdict: summary.verdict,
        passed: summary.passed,
        total: summary.total,
        durationMs: 4,
        results,
        createdAt: new Date(attempt.startedAt.getTime() + 20 * 60_000),
      };
    }),
  );
}
