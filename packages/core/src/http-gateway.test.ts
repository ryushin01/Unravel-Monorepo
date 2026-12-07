import type { CaseResult } from "@unravel/domain";
import { createMemoryDb, type DbHandle } from "./db/client";
import { AppError, httpStatusOf, isAppError } from "./errors";
import { createLocalGateway, type Gateway } from "./gateway";
import { createHttpGateway } from "./http-gateway";
import { SEED_PASSWORD, seedAccounts } from "./seed";

// HTTP 게이트웨이가 NestJS API(apps/api)와 같은 경로·메서드·본문으로 부르고, 응답을 zod로 검증하는지 본다.
// 가짜 fetch가 요청을 메모리 PGlite의 로컬 게이트웨이로 이어 주는 작은 서버 노릇을 한다(경로 표는 apps/api 컨트롤러와 같음).

let handle: DbHandle;
let local: Gateway;
const seen: string[] = [];

beforeAll(async () => {
  handle = await createMemoryDb();
  local = createLocalGateway(async () => handle.db);
});

afterAll(async () => {
  await handle.close();
});

type Route = {
  method: string;
  pattern: RegExp;
  handle: (args: {
    token: string | null;
    params: string[];
    query: URLSearchParams;
    body: unknown;
  }) => Promise<unknown>;
};

const field = (body: unknown, key: string): unknown =>
  typeof body === "object" && body !== null && key in body
    ? Object.entries(body).find(([k]) => k === key)?.[1]
    : undefined;
const text = (value: unknown) => (typeof value === "string" ? value : "");

const routes: Route[] = [
  { method: "POST", pattern: /^\/auth\/login$/, handle: ({ body }) => local.login(body) },
  {
    method: "POST",
    pattern: /^\/auth\/demo$/,
    handle: ({ body }) => local.demoLogin(field(body, "role")),
  },
  {
    method: "GET",
    pattern: /^\/auth\/me$/,
    // API는 로그인하지 않았거나 토큰이 틀리면 401로 답한다.
    handle: async ({ token }) => {
      const user = await local.me(token);
      if (!user) throw new AppError("UNAUTHORIZED", "로그인이 필요합니다.");
      return user;
    },
  },
  {
    method: "GET",
    pattern: /^\/problems$/,
    handle: ({ query }) =>
      local.listProblems({
        q: query.get("q") ?? undefined,
        level: query.has("level") ? Number(query.get("level")) : undefined,
        tag: query.get("tag") ?? undefined,
      }),
  },
  {
    method: "GET",
    pattern: /^\/problems\/([^/]+)\/cases$/,
    handle: ({ token, params }) => local.getJudgeCases(token, text(params[0])),
  },
  {
    method: "GET",
    pattern: /^\/problems\/([^/]+)\/note$/,
    handle: ({ token, params }) => local.getNote(token, text(params[0])),
  },
  {
    method: "PUT",
    pattern: /^\/problems\/([^/]+)\/note$/,
    handle: ({ token, params, body }) =>
      local.saveNote(token, text(params[0]), field(body, "body")),
  },
  {
    method: "GET",
    pattern: /^\/problems\/([^/]+)$/,
    handle: ({ params }) => local.getProblem(text(params[0])),
  },
  {
    method: "GET",
    pattern: /^\/me\/problem-statuses$/,
    handle: ({ token }) => local.problemStatuses(token),
  },
  { method: "GET", pattern: /^\/me\/stats$/, handle: ({ token }) => local.getLearnerStats(token) },
  {
    method: "POST",
    pattern: /^\/submissions$/,
    handle: ({ token, body }) => local.createSubmission(token, body),
  },
  {
    method: "GET",
    pattern: /^\/submissions$/,
    handle: ({ token, query }) => local.listMySubmissions(token, query.get("problem") ?? undefined),
  },
  {
    method: "GET",
    pattern: /^\/submissions\/([^/]+)$/,
    handle: ({ token, params }) => local.getSubmission(token, text(params[0])),
  },
  {
    method: "GET",
    pattern: /^\/assessments$/,
    handle: ({ token }) => local.listAssessments(token),
  },
  {
    method: "POST",
    pattern: /^\/assessments$/,
    handle: ({ token, body }) => local.createAssessment(token, body),
  },
  {
    method: "GET",
    pattern: /^\/assessments\/([^/]+)$/,
    handle: ({ token, params }) => local.getAssessment(token, text(params[0])),
  },
  {
    method: "PATCH",
    pattern: /^\/assessments\/([^/]+)$/,
    handle: ({ token, params, body }) =>
      local.setAssessmentStatus(token, text(params[0]), field(body, "status")),
  },
  {
    method: "GET",
    pattern: /^\/invites\/([^/]+)$/,
    handle: ({ params }) => local.getAssessmentByCode(text(params[0])),
  },
  {
    method: "POST",
    pattern: /^\/invites\/([^/]+)\/attempts$/,
    handle: ({ token, params }) => local.startAttempt(token, text(params[0])),
  },
  {
    method: "GET",
    pattern: /^\/attempts\/([^/]+)$/,
    handle: ({ token, params }) => local.getAttemptView(token, text(params[0])),
  },
  {
    method: "POST",
    pattern: /^\/attempts\/([^/]+)\/finish$/,
    handle: ({ token, params }) => local.finishAttempt(token, text(params[0])),
  },
  { method: "GET", pattern: /^\/admin\/stats$/, handle: ({ token }) => local.adminStats(token) },
  {
    method: "GET",
    pattern: /^\/admin\/problems$/,
    handle: ({ token }) => local.adminListProblems(token),
  },
  {
    method: "GET",
    pattern: /^\/admin\/problems\/([^/]+)$/,
    handle: ({ token, params }) => local.adminGetProblem(token, text(params[0])),
  },
  {
    method: "PUT",
    pattern: /^\/admin\/problems$/,
    handle: ({ token, body }) => local.adminSaveProblem(token, body),
  },
  {
    method: "GET",
    pattern: /^\/admin\/users$/,
    handle: ({ token }) => local.adminListUsers(token),
  },
  {
    method: "GET",
    pattern: /^\/admin\/submissions$/,
    handle: ({ token }) => local.adminListSubmissions(token),
  },
];

const json = (status: number, value: unknown) =>
  new Response(JSON.stringify(value ?? null), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** 로컬 게이트웨이를 HTTP처럼 부르는 가짜 fetch. AppError는 apps/api 필터처럼 상태 코드와 본문으로 바꾼다. */
const fakeApi: typeof fetch = async (input, init) => {
  const request = input instanceof Request ? input : new Request(input, init);
  const url = new URL(request.url);
  seen.push(`${request.method} ${url.pathname}${url.search}`);
  const route = routes.find(
    (candidate) => candidate.method === request.method && candidate.pattern.test(url.pathname),
  );
  if (!route) return json(404, { code: "NOT_FOUND", message: "없는 경로입니다." });
  const params = (route.pattern.exec(url.pathname) ?? []).slice(1).map(decodeURIComponent);
  const auth = request.headers.get("Authorization");
  const raw = request.method === "GET" ? "" : await request.text();
  try {
    const result = await route.handle({
      token: auth?.startsWith("Bearer ") ? auth.slice(7) : null,
      params,
      query: url.searchParams,
      body: raw ? JSON.parse(raw) : undefined,
    });
    return json(200, result);
  } catch (error) {
    if (isAppError(error))
      return json(httpStatusOf[error.code], {
        code: error.code,
        message: error.message,
        fieldErrors: error.fieldErrors,
      });
    throw error;
  }
};

const passed = (n: number): CaseResult[] =>
  Array.from({ length: n }, () => ({ status: "passed", durationMs: 1, logs: [] }));

describe("HTTP 게이트웨이(openapi-fetch)", () => {
  const http = createHttpGateway("http://api.test/base-path-is-ignored", { fetcher: fakeApi });
  const login = async (email: string) =>
    (await http.login({ email, password: SEED_PASSWORD })).token;

  it("로그인·내 정보·문제 목록과 거르기·상세·채점 사례를 부른다", async () => {
    const token = await login(seedAccounts.learner.email);
    expect(await http.me(token)).toMatchObject({ email: seedAccounts.learner.email });
    expect(await http.me(null)).toBeNull();
    expect(await http.me("invalid.token.value")).toBeNull();
    // 둘러보기 로그인은 데모 모드에서만 된다. CI 환경 값과 상관없이 데모 모드를 켜고 확인한 뒤 되돌린다.
    const saved = process.env.NEXT_PUBLIC_DEMO;
    process.env.NEXT_PUBLIC_DEMO = "1";
    try {
      expect((await http.demoLogin("company")).user.role).toBe("company");
    } finally {
      if (saved === undefined) delete process.env.NEXT_PUBLIC_DEMO;
      else process.env.NEXT_PUBLIC_DEMO = saved;
    }

    expect((await http.listProblems()).length).toBe(100);
    const level3 = await http.listProblems({ level: 3, q: "", tag: undefined });
    expect(level3.every((p) => p.level === 3)).toBe(true);
    expect(seen).toContain("GET /problems?level=3");
    expect((await http.getProblem("knot-marks")).title).toBe("매듭 표시 세기");
    expect((await http.getJudgeCases(token, "knot-marks")).cases.length).toBe(7);
    expect(await http.problemStatuses(null)).toEqual({});
    expect(typeof (await http.problemStatuses(token))).toBe("object");
  });

  it("제출·기록·노트·학습 요약", async () => {
    const token = await login(seedAccounts.learner3.email);
    const created = await http.createSubmission(token, {
      problemSlug: "window-total",
      code: "function solution() { return 0 }",
      results: passed(8),
    });
    expect(created).toMatchObject({ verdict: "accepted", passed: 8 });
    expect((await http.listMySubmissions(token, "window-total"))[0]?.id).toBe(created.id);
    expect(seen).toContain("GET /submissions?problem=window-total");
    expect((await http.getSubmission(token, created.id)).code).toContain("solution");
    expect((await http.getLearnerStats(token)).solved).toBeGreaterThanOrEqual(1);
    const body = { type: "doc", content: [{ type: "paragraph", content: [] }] };
    expect((await http.saveNote(token, "window-total", body)).body).toEqual(body);
    expect((await http.getNote(token, "window-total")).body).toEqual(body);
  });

  it("기업 코딩 테스트와 응시 흐름", async () => {
    const company = await login(seedAccounts.company.email);
    const created = await http.createAssessment(company, {
      title: "HTTP 게이트웨이 확인",
      description: "",
      durationMinutes: 30,
      problemSlugs: ["thread-total"],
    });
    expect((await http.listAssessments(company)).some((a) => a.id === created.id)).toBe(true);
    expect((await http.getAssessment(company, created.id)).title).toBe("HTTP 게이트웨이 확인");
    expect((await http.getAssessmentByCode(created.inviteCode)).id).toBe(created.id);

    const learner = await login(seedAccounts.learner.email);
    const attempt = await http.startAttempt(learner, created.inviteCode);
    expect((await http.getAttemptView(learner, attempt.id)).problems).toHaveLength(1);
    expect((await http.finishAttempt(learner, attempt.id)).finishedAt).not.toBeNull();
    expect((await http.setAssessmentStatus(company, created.id, "closed")).status).toBe("closed");
  });

  it("백오피스 통계·문제·사용자·제출과 저장", async () => {
    const admin = await login(seedAccounts.admin.email);
    expect((await http.adminStats(admin)).problems).toBe(101);
    const problems = await http.adminListProblems(admin);
    const first = problems[0];
    if (!first) throw new Error("문제가 없습니다.");
    const full = await http.adminGetProblem(admin, first.id);
    const {
      acceptedCount: _a,
      submissionCount: _s,
      hiddenCount: _h,
      updatedAt: _u,
      ...input
    } = full;
    expect(
      (await http.adminSaveProblem(admin, { ...input, summary: "HTTP로 고친 한 줄 소개" })).summary,
    ).toBe("HTTP로 고친 한 줄 소개");
    expect((await http.adminListUsers(admin)).length).toBe(5);
    expect((await http.adminListSubmissions(admin)).length).toBeGreaterThan(0);
  });

  it("업무 오류는 AppError로, 본문 없는 4xx는 상태 코드로, 5xx는 일반 오류로 바꾼다", async () => {
    await expect(http.getProblem("no-such-problem")).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(
      http.login({ email: seedAccounts.learner.email, password: "wrong" }),
    ).rejects.toBeInstanceOf(AppError);

    const bare = (status: number) =>
      createHttpGateway("http://api.test", {
        fetcher: async () => new Response("", { status }),
      });
    await expect(bare(403).listProblems()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(bare(500).listProblems()).rejects.toThrow(/API 오류 500/);
    await expect(bare(500).me("token")).rejects.toThrow(/API 오류 500/);

    // 응답 모양이 스키마와 다르면 zod가 거절한다(대체 데이터로 넘어갈 수 있게 일반 오류).
    const wrongShape = createHttpGateway("http://api.test", {
      fetcher: async () => json(200, [{ slug: 1 }]),
    });
    await expect(wrongShape.listProblems()).rejects.not.toBeInstanceOf(AppError);
  });
});
