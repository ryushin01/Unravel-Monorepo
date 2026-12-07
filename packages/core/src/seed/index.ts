// 빈 DB에 처음 데이터(시드)를 넣는 파일입니다. 계정, 문제 100개와 작성 중 문제, 학습 기록, 노트, 코딩 테스트, 응시 기록을 만듭니다.
// .env 없이 clone → install → dev만으로 모든 화면이 채워져 보이는 것이 이 시드 덕분입니다.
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
import { draftProblem, type SeedProblem, seedProblems } from "./problems";

export { draftProblem, seedProblems } from "./problems";

// 시드 계정의 비밀번호입니다. 로컬 개발·테스트용이며, 공개 데모는 비밀번호 없이 "둘러보기" 버튼으로 들어갑니다.
export const SEED_PASSWORD = "unravel1234";

// 시드 계정입니다: 학습자 셋, 기업 담당자, 운영자.
export const seedAccounts = {
  learner: { email: "learner@unravel.dev", name: "한결" },
  learner2: { email: "dain@unravel.dev", name: "에린" },
  learner3: { email: "minho@unravel.dev", name: "민호" },
  company: { email: "hiring@byeolbit.example", name: "별빛랩 채용팀" },
  admin: { email: "ops@unravel.dev", name: "운영팀 서윤" },
} as const;

// 데모에서 바로 써 볼 수 있는 초대 코드입니다.
export const DEMO_INVITE_CODE = "BYEOL1";

// 하루를 밀리초로 적은 값입니다.
const DAY = 24 * 60 * 60 * 1000;

// 문제를 DB에 넣을 모양으로 바꿉니다.
// 생성·수정 시각은 시드하는 순간(now)이 아니라 문제마다 적어 둔 고정 시각(publishedAt)을 씁니다. 인스턴스마다 따로 시드해도 RSS 피드의 pubDate와 사이트맵의 lastmod가 요청마다 바뀌지 않습니다.
function problemRow({ publishedAt, ...problem }: SeedProblem, published: boolean) {
  const at = new Date(publishedAt);
  return {
    id: seedId(`problem:${problem.slug}`),
    ...problem,
    published,
    createdAt: at,
    updatedAt: at,
  };
}

// "total개 가운데 passed개 통과"인 사례별 결과를 만듭니다.
function passedResults(total: number, passed: number): CaseResult[] {
  return Array.from({ length: total }, (_, i) => ({
    status: i < passed ? "passed" : "failed",
    actual: i < passed ? undefined : "0",
    durationMs: 1,
    logs: [],
  }));
}

// 빈 DB에 데모 데이터를 넣습니다. 날짜는 지금(now)을 기준으로 지난 14일에 흩어 둡니다.
export async function seedDatabase(db: Db, now = new Date()): Promise<void> {
  // 모든 시드 계정이 같은 비밀번호라 해시는 한 번만 만듭니다.
  const passwordHash = await hashPassword(SEED_PASSWORD);

  // 회사 하나를 만듭니다. returning()은 넣은 줄을 돌려줍니다.
  const [company] = await db
    .insert(companies)
    .values({ id: seedId("company:별빛랩"), name: "별빛랩" })
    .returning();
  if (!company) throw new Error("시드: 회사를 만들지 못했습니다.");

  // 계정 다섯을 한 번에 넣습니다.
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
  // 이메일로 찾기 쉽게 Map에 담습니다.
  const byEmail = new Map(userRows.map((u) => [u.email, u]));
  const learner = byEmail.get(seedAccounts.learner.email);
  const learner2 = byEmail.get(seedAccounts.learner2.email);
  const learner3 = byEmail.get(seedAccounts.learner3.email);
  if (!learner || !learner2 || !learner3) throw new Error("시드: 사용자를 만들지 못했습니다.");

  // 공개 문제 100개와 작성 중 문제 하나를 넣습니다.
  const problemRows = await db
    .insert(problems)
    .values([
      ...seedProblems.map((problem) => problemRow(problem, true)),
      problemRow(draftProblem, false),
    ])
    .returning();
  const bySlug = new Map(problemRows.map((row) => [row.slug, row]));
  // 주소 이름으로 문제를 찾는 도우미입니다. 없으면 바로 오류를 내 시드의 오타를 알아챕니다.
  const problemOf = (slug: string) => {
    const row = bySlug.get(slug);
    if (!row) throw new Error(`시드: 문제 ${slug}가 없습니다.`);
    return row;
  };

  // 학습 기록입니다: [사용자, 문제, 며칠 전, 통과 수]. 같은 문제를 두 번 낸 줄은 "틀렸다가 맞힌" 흐름입니다.
  const history: [typeof learner, string, number, number][] = [
    [learner, "thread-total", 13, 7],
    [learner, "knot-marks", 12, 5],
    [learner, "knot-marks", 12, 7],
    [learner, "second-longest", 10, 7],
    [learner, "stitch-brackets", 8, 6],
    [learner, "stitch-brackets", 7, 9],
    [learner, "window-total", 5, 8],
    [learner, "longest-same-color", 3, 4],
    [learner2, "thread-total", 11, 7],
    [learner2, "pair-lengths", 9, 9],
    [learner2, "stain-patches", 6, 3],
    [learner2, "stain-patches", 6, 8],
    [learner2, "rising-threads", 2, 9],
    [learner3, "thread-total", 4, 5],
    [learner3, "knot-marks", 1, 7],
    [learner3, "cart-load", 0, 2],
  ];
  // 기록마다 제출 한 줄을 만듭니다.
  await db.insert(submissions).values(
    history.map(([user, slug, daysAgo, passed]) => {
      const problem = problemOf(slug);
      const total = problem.examples.length + problem.hiddenTests.length;
      const results = passedResults(total, Math.min(passed, total));
      const summary = summarize(results);
      return {
        userId: user.id,
        problemId: problem.id,
        // 정답이면 참고 풀이를, 아니면 시작 코드를 제출한 코드로 넣습니다.
        code: summary.verdict === "accepted" ? problem.referenceSolution : problem.starterCode,
        verdict: summary.verdict,
        passed: summary.passed,
        total: summary.total,
        durationMs: 3 + passed,
        results,
        // 같은 날의 제출 시각이 겹치지 않게 몇 시간씩 어긋나게 합니다.
        createdAt: new Date(now.getTime() - daysAgo * DAY - (passed % 5) * 3_600_000),
      };
    }),
  );

  // 학습 노트 하나를 넣습니다(Tiptap JSON).
  await db.insert(notes).values({
    userId: learner.id,
    problemId: problemOf("stitch-brackets").id,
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

  // 기업의 코딩 테스트 둘을 넣습니다: 진행 중 하나(초대 코드 공개), 마감 하나.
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

  // 코딩 테스트마다 출제한 문제를 순서대로 잇습니다.
  const openSlugs = ["knot-marks", "window-total", "rising-threads"];
  const closedSlugs = ["thread-total", "stitch-brackets"];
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

  // 지원자 두 명이 이미 응시를 마친 상태로 만듭니다.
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
  // 응시 중에 낸 제출입니다: [몇 번째 응시, 문제, 통과 수].
  const attemptSubs: [number, string, number][] = [
    [0, "knot-marks", 7],
    [0, "window-total", 8],
    [0, "rising-threads", 6],
    [1, "knot-marks", 7],
    [1, "window-total", 3],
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
