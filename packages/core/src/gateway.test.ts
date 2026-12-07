import type { CaseResult } from "@unravel/domain";
import { createMemoryDb, type DbHandle } from "./db/client";
import { AppError } from "./errors";
import { createLocalGateway, type Gateway } from "./gateway";
import { DEMO_INVITE_CODE, SEED_PASSWORD, seedAccounts } from "./seed";

let handle: DbHandle;
let gateway: Gateway;

beforeAll(async () => {
  handle = await createMemoryDb();
  gateway = createLocalGateway(async () => handle.db);
});

afterAll(async () => {
  await handle.close();
});

const login = async (email: string) =>
  (await gateway.login({ email, password: SEED_PASSWORD })).token;
const passed = (n: number): CaseResult[] =>
  Array.from({ length: n }, () => ({ status: "passed", durationMs: 1, logs: [] }));

describe("로그인", () => {
  it("시드 계정으로 로그인하면 토큰과 사용자를 돌려준다", async () => {
    const result = await gateway.login({
      email: seedAccounts.company.email,
      password: SEED_PASSWORD,
    });
    expect(result.user).toMatchObject({ role: "company", companyName: "별빛랩" });
    expect(await gateway.me(result.token)).toMatchObject({ email: seedAccounts.company.email });
  });

  it("비밀번호가 틀리면 같은 문구로 거절한다", async () => {
    await expect(
      gateway.login({ email: seedAccounts.learner.email, password: "wrong" }),
    ).rejects.toMatchObject({
      code: "UNAUTHORIZED",
      message: "이메일 또는 비밀번호가 맞지 않습니다.",
    });
  });

  it("데모 모드가 아니면 둘러보기 로그인을 막고, 켜면 허용한다", async () => {
    // CI는 데모 빌드라 NEXT_PUBLIC_DEMO=1을 둔다. 이 테스트는 두 값을 직접 정하고 끝나면 되돌린다.
    const saved = { next: process.env.NEXT_PUBLIC_DEMO, demo: process.env.DEMO_MODE };
    try {
      delete process.env.NEXT_PUBLIC_DEMO;
      delete process.env.DEMO_MODE;
      await expect(gateway.demoLogin("learner")).rejects.toBeInstanceOf(AppError);
      process.env.DEMO_MODE = "1";
      const result = await gateway.demoLogin("admin");
      expect(result.user.role).toBe("admin");
    } finally {
      for (const [key, value] of [
        ["NEXT_PUBLIC_DEMO", saved.next],
        ["DEMO_MODE", saved.demo],
      ] as const) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
    }
  });

  it("잘못된 토큰은 로그인하지 않은 것으로 본다", async () => {
    expect(await gateway.me("not-a-token")).toBeNull();
  });
});

describe("문제와 제출", () => {
  it("문제 상세에 시간·메모리 제한과 모범 답안 해설이 있다", async () => {
    const problem = await gateway.getProblem("splice-cost");
    expect(problem).toMatchObject({ level: 5, timeLimitMs: 3000, memoryLimitMb: 256 });
    expect(problem.editorial?.timeComplexity).toBe("O(n^3)");
    expect(problem.editorial?.modelAnswers.map((a) => a.language)).toEqual(["javascript"]);
  });

  it("공개 문제만 보이고 필터가 동작한다", async () => {
    const all = await gateway.listProblems();
    expect(all).toHaveLength(100);
    expect(all.some((p) => p.slug === "zigzag-reading")).toBe(false);
    expect((await gateway.listProblems({ level: 3 })).every((p) => p.level === 3)).toBe(true);
    expect((await gateway.listProblems({ level: 5 })).map((p) => p.slug)).toContain("tension-log");
    expect((await gateway.listProblems({ q: "스택" })).map((p) => p.slug)).toContain(
      "stitch-brackets",
    );
    await expect(gateway.getProblem("zigzag-reading")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("갈래·검색어로 거르고, 풀이 상태는 로그인한 사람에게만 알려 준다", async () => {
    const stacks = await gateway.listProblems({ tag: "스택" });
    expect(stacks.length).toBeGreaterThan(0);
    expect(stacks.every((p) => p.tags.includes("스택"))).toBe(true);
    // 검색어는 대소문자를 가리지 않고 제목·소개·갈래·주소 이름에서 찾는다.
    expect((await gateway.listProblems({ q: "KNOT-MARKS" })).map((p) => p.slug)).toEqual([
      "knot-marks",
    ]);
    expect(await gateway.listProblems({ q: "없는검색어", level: 1, tag: "배열" })).toEqual([]);
    expect(await gateway.listProblems({ level: 2, tag: "스택" })).toHaveLength(1);

    expect(await gateway.problemStatuses(null)).toEqual({});
    const statuses = await gateway.problemStatuses(await login(seedAccounts.learner.email));
    // 시드 기록: 한결은 '남은 실 모두 더하기'를 풀었고 '같은 색이 가장 길게 이어진 곳'은 시도만 했다.
    expect(statuses["thread-total"]).toBe("solved");
    expect(statuses["longest-same-color"]).toBe("tried");
    expect(statuses["overlap-area"]).toBeUndefined();
  });

  it("문제 상세에는 숨은 테스트가 없고, 채점용 테스트는 로그인해야 받는다", async () => {
    const detail = await gateway.getProblem("knot-marks");
    expect(detail).not.toHaveProperty("hiddenTests");
    expect(detail.hiddenCount).toBe(5);
    await expect(gateway.getJudgeCases(null, "knot-marks")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    const token = await login(seedAccounts.learner.email);
    expect(await gateway.getJudgeCases(token, "knot-marks")).toMatchObject({
      cases: { length: 7 },
      timeLimitMs: 2000,
    });
  });

  it("작성 중 문제는 상세·채점용 테스트·노트·제출 어디에서도 찾을 수 없다", async () => {
    const token = await login(seedAccounts.learner.email);
    const hidden = { code: "NOT_FOUND" };
    await expect(gateway.getProblem("zigzag-reading")).rejects.toMatchObject(hidden);
    await expect(gateway.getJudgeCases(token, "zigzag-reading")).rejects.toMatchObject(hidden);
    await expect(gateway.getNote(token, "zigzag-reading")).rejects.toMatchObject(hidden);
    await expect(
      gateway.createSubmission(token, {
        problemSlug: "zigzag-reading",
        code: "function solution() {}",
        results: passed(3),
      }),
    ).rejects.toMatchObject(hidden);
  });

  it("문제 상세의 숨은 테스트 수와 제출 수는 그 문제의 것만 센다", async () => {
    // 큰 숨은 테스트가 있는 문제도 개수만 내려온다(내용은 제출할 때 따로 받는다).
    const big = await gateway.getProblem("tension-log");
    expect(big.hiddenCount).toBe(5);
    expect(big).not.toHaveProperty("referenceSolution");
    // 시드 기록: '남은 실 모두 더하기'는 세 학습자가 한 번씩 냈고 그중 둘이 정답이다.
    const seeded = await gateway.getProblem("thread-total");
    expect(seeded.submissionCount).toBe(3);
    expect(seeded.acceptedCount).toBe(2);
    const untouched = await gateway.getProblem("overlap-area");
    expect(untouched.submissionCount).toBe(0);
  });

  it("제출하면 서버가 사례별 결과로 판정을 다시 계산하고 기록한다", async () => {
    const token = await login(seedAccounts.learner3.email);
    const created = await gateway.createSubmission(token, {
      problemSlug: "window-total",
      code: "function solution() { return 0 }",
      results: [...passed(7), { status: "timeout", durationMs: 2000, logs: [] }],
    });
    expect(created).toMatchObject({ verdict: "timeout", passed: 7, total: 8 });
    const mine = await gateway.listMySubmissions(token, "window-total");
    expect(mine[0]?.id).toBe(created.id);
    expect((await gateway.problemStatuses(token))["window-total"]).toBe("tried");
  });

  it("결과 수가 테스트 수와 다르면 거절한다", async () => {
    const token = await login(seedAccounts.learner3.email);
    await expect(
      gateway.createSubmission(token, {
        problemSlug: "window-total",
        code: "x",
        results: passed(2),
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });
  });

  it("남의 제출 코드는 볼 수 없다", async () => {
    const owner = await login(seedAccounts.learner.email);
    const [first] = await gateway.listMySubmissions(owner);
    if (!first) throw new Error("시드 제출이 없습니다.");
    const other = await login(seedAccounts.learner2.email);
    await expect(gateway.getSubmission(other, first.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    const admin = await login(seedAccounts.admin.email);
    expect((await gateway.getSubmission(admin, first.id)).code.length).toBeGreaterThan(0);
  });

  it("노트를 저장하고 다시 읽는다", async () => {
    const token = await login(seedAccounts.learner.email);
    const body = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "투 포인터" }] }],
    };
    await gateway.saveNote(token, "longest-same-color", body);
    expect((await gateway.getNote(token, "longest-same-color")).body).toEqual(body);
    await expect(
      gateway.saveNote(token, "longest-same-color", {
        type: "doc",
        content: [{ type: "image", attrs: { src: "x" } }],
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });
  });

  it("노트는 글자 수 한도를 넘으면 저장하지 않는다", async () => {
    const token = await login(seedAccounts.learner.email);
    const long = {
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "가".repeat(5_001) }] }],
    };
    await expect(gateway.saveNote(token, "thread-total", long)).rejects.toMatchObject({
      code: "VALIDATION",
      message: expect.stringContaining("5,000자"),
    });
    // 거절된 뒤에는 아무것도 저장되지 않아 빈 노트로 읽힌다.
    expect((await gateway.getNote(token, "thread-total")).updatedAt).toBeNull();
  });
});

describe("기업 코딩 테스트", () => {
  it("기업 담당자가 테스트를 만들고, 학습자가 초대 코드로 응시·제출하면 점수가 보인다", async () => {
    const company = await login(seedAccounts.company.email);
    const created = await gateway.createAssessment(company, {
      title: "검증용 테스트",
      description: "",
      durationMinutes: 30,
      problemSlugs: ["thread-total", "knot-marks"],
    });
    expect(created.inviteCode).toMatch(/^[A-Z0-9]{6}$/);

    const learner = await login(seedAccounts.learner.email);
    const attempt = await gateway.startAttempt(learner, created.inviteCode.toLowerCase());
    const again = await gateway.startAttempt(learner, created.inviteCode);
    expect(again.id).toBe(attempt.id);

    const view = await gateway.getAttemptView(learner, attempt.id);
    expect(view.problems.map((p) => p.slug)).toEqual(["thread-total", "knot-marks"]);
    expect(view.problems.every((p) => p.steps.length === 0)).toBe(true);
    // 코딩 테스트 중에는 모범 답안 해설도 내려 주지 않는다.
    expect(view.problems.every((p) => p.editorial === null)).toBe(true);
    expect(view.problems.map((p) => p.timeLimitMs)).toEqual([2000, 2000]);

    await gateway.createSubmission(learner, {
      problemSlug: "thread-total",
      code: "x",
      results: passed(7),
      attemptId: attempt.id,
    });
    await expect(
      gateway.createSubmission(learner, {
        problemSlug: "window-total",
        code: "x",
        results: passed(8),
        attemptId: attempt.id,
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });
    await gateway.finishAttempt(learner, attempt.id);
    await expect(
      gateway.createSubmission(learner, {
        problemSlug: "knot-marks",
        code: "x",
        results: passed(7),
        attemptId: attempt.id,
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    const detail = await gateway.getAssessment(company, created.id);
    expect(detail.attempts).toHaveLength(1);
    expect(detail.attempts[0]?.score).toBe(50);
    expect(detail.attempts[0]?.submissions[0]?.code).toBe("x");
  });

  it("공개되지 않은 문제로는 테스트를 만들 수 없고, 초대 코드 모양이 틀리면 찾지 않는다", async () => {
    const company = await login(seedAccounts.company.email);
    await expect(
      gateway.createAssessment(company, {
        title: "작성 중 문제 테스트",
        description: "",
        durationMinutes: 30,
        problemSlugs: ["thread-total", "zigzag-reading"],
      }),
    ).rejects.toMatchObject({
      code: "VALIDATION",
      fieldErrors: { problemSlugs: "공개된 문제만 고를 수 있습니다." },
    });
    await expect(gateway.getAssessmentByCode("짧음")).rejects.toMatchObject({
      code: "VALIDATION",
      fieldErrors: { code: "초대 코드는 영문·숫자 6자입니다." },
    });
  });

  it("응시 시간이 끝난 뒤의 제출은 받지 않는다(서버 시각 기준)", async () => {
    const company = await login(seedAccounts.company.email);
    const created = await gateway.createAssessment(company, {
      title: "시간 제한 확인",
      description: "",
      durationMinutes: 10,
      problemSlugs: ["thread-total"],
    });
    const learner = await login(seedAccounts.learner2.email);
    const attempt = await gateway.startAttempt(learner, created.inviteCode);
    // 브라우저의 타이머를 믿지 않는다. 서버 시각이 마감(시작 + 10분)을 지나면 거절한다.
    const now = jest.spyOn(Date, "now").mockReturnValue(Date.now() + 11 * 60_000);
    try {
      await expect(
        gateway.createSubmission(learner, {
          problemSlug: "thread-total",
          code: "x",
          results: passed(7),
          attemptId: attempt.id,
        }),
      ).rejects.toMatchObject({ code: "CONFLICT", message: "응시 시간이 끝났습니다." });
    } finally {
      now.mockRestore();
    }
  });

  it("다른 역할은 기업 기능을 쓸 수 없고, 마감한 테스트는 초대 코드로 찾을 수 없다", async () => {
    const learner = await login(seedAccounts.learner.email);
    await expect(gateway.listAssessments(learner)).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(gateway.getAssessmentByCode("STAR26")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    expect((await gateway.getAssessmentByCode(DEMO_INVITE_CODE)).problemCount).toBe(3);
  });
});

describe("백오피스", () => {
  it("운영자만 통계와 사용자 목록을 본다", async () => {
    const learner = await login(seedAccounts.learner.email);
    await expect(gateway.adminStats(learner)).rejects.toMatchObject({ code: "FORBIDDEN" });
    const admin = await login(seedAccounts.admin.email);
    const stats = await gateway.adminStats(admin);
    expect(stats.problems).toBe(101);
    expect(stats.recentDays).toHaveLength(14);
    expect((await gateway.adminListUsers(admin)).length).toBe(5);
  });

  it("문제를 공개로 바꾸면 학습자 목록에 나타나고, 겹치는 주소 이름은 막는다", async () => {
    const admin = await login(seedAccounts.admin.email);
    const draft = (await gateway.adminListProblems(admin)).find((p) => p.slug === "zigzag-reading");
    if (!draft) throw new Error("작성 중 문제가 없습니다.");
    const full = await gateway.adminGetProblem(admin, draft.id);
    await gateway.adminSaveProblem(admin, { ...full, published: true });
    expect((await gateway.listProblems()).some((p) => p.slug === "zigzag-reading")).toBe(true);
    await expect(
      gateway.adminSaveProblem(admin, { ...full, id: undefined, published: false }),
    ).rejects.toMatchObject({
      code: "CONFLICT",
      fieldErrors: { slug: "이미 쓰는 주소 이름입니다." },
    });
  });

  it("id 없이 저장하면 새 문제를 만들고, 없는 id는 찾지 못한다", async () => {
    const admin = await login(seedAccounts.admin.email);
    const base = (await gateway.adminListProblems(admin)).find((p) => p.slug === "thread-total");
    if (!base) throw new Error("기준 문제가 없습니다.");
    const full = await gateway.adminGetProblem(admin, base.id);
    const created = await gateway.adminSaveProblem(admin, {
      ...full,
      id: undefined,
      slug: "thread-total-copy",
      title: "남은 실 모두 더하기(복사)",
      published: false,
    });
    expect(created.id).not.toBe(base.id);
    expect(created.hiddenTests).toEqual(full.hiddenTests);
    expect(created.submissionCount).toBe(0);
    // 비공개로 만들었으므로 학습자 목록에는 나타나지 않는다.
    expect((await gateway.listProblems()).some((p) => p.slug === "thread-total-copy")).toBe(false);
    await expect(gateway.adminGetProblem(admin, "not-a-uuid")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

describe("오프라인 대체", () => {
  it("API에 닿지 않으면 메모리 데이터로 답하고, 업무 오류는 그대로 던진다", async () => {
    const { createHttpGateway } = await import("./http-gateway");
    const { createResilientGateway } = await import("./resilient-gateway");
    const failing: typeof fetch = async () => {
      throw new TypeError("fetch failed");
    };
    const fallbacks: unknown[] = [];
    const resilient = createResilientGateway(
      createHttpGateway("http://127.0.0.1:9", { fetcher: failing }),
      gateway,
      {
        onFallback: (error) => fallbacks.push(error),
      },
    );
    expect(resilient.isFallback()).toBe(false);
    expect((await resilient.listProblems()).length).toBeGreaterThan(0);
    expect(resilient.isFallback()).toBe(true);
    expect(fallbacks).toHaveLength(1);
    await expect(resilient.getProblem("no-such-problem")).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("API의 업무 오류 응답은 AppError로 바꿔 대체하지 않는다", async () => {
    const { createHttpGateway } = await import("./http-gateway");
    const notFound: typeof fetch = async () =>
      new Response(JSON.stringify({ code: "NOT_FOUND", message: "문제를 찾지 못했습니다." }), {
        status: 404,
      });
    const http = createHttpGateway("http://api.test", { fetcher: notFound });
    await expect(http.getProblem("x")).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "문제를 찾지 못했습니다.",
    });
  });

  it("명세의 경로로 요청을 만들고 토큰·쿼리·경로 매개변수를 예전과 같게 보낸다", async () => {
    const { createHttpGateway } = await import("./http-gateway");
    const seen: Request[] = [];
    const recording: typeof fetch = async (input) => {
      if (input instanceof Request) seen.push(input);
      return new Response("[]", { status: 200, headers: { "Content-Type": "application/json" } });
    };
    // API_URL 뒤의 경로는 예전(new URL(경로, baseUrl))처럼 쓰지 않는다.
    const http = createHttpGateway("http://api.test/ignored/", { fetcher: recording });

    await http.listMySubmissions("tok", "a b/c");
    await http.listProblems({ q: "", level: 3 });
    await expect(http.getProblem("x/y")).rejects.toThrow();

    expect(seen.map((r) => r.url)).toEqual([
      "http://api.test/submissions?problem=a%20b%2Fc",
      "http://api.test/problems?level=3",
      "http://api.test/problems/x%2Fy",
    ]);
    const [first, second] = seen;
    expect(first?.method).toBe("GET");
    expect(first?.headers.get("authorization")).toBe("Bearer tok");
    expect(first?.headers.get("accept")).toBe("application/json");
    expect(first?.cache).toBe("no-store");
    expect(first?.signal).toBeInstanceOf(AbortSignal);
    expect(second?.headers.has("authorization")).toBe(false);
  });

  it("본문이 있으면 JSON으로 보내고, 규격에 없는 오류 응답은 상태 코드로 AppError를 만든다", async () => {
    const { createHttpGateway } = await import("./http-gateway");
    const seen: { method: string; type: string | null; body: string }[] = [];
    const forbidden: typeof fetch = async (input) => {
      if (input instanceof Request)
        seen.push({
          method: input.method,
          type: input.headers.get("content-type"),
          body: await input.text(),
        });
      return new Response("막힘", { status: 403 });
    };
    const http = createHttpGateway("http://api.test", { fetcher: forbidden });
    await expect(http.setAssessmentStatus("tok", "a1", "closed")).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    expect(seen).toEqual([
      { method: "PATCH", type: "application/json", body: JSON.stringify({ status: "closed" }) },
    ]);
  });

  it("PostgreSQL에 닿지 않으면 시드가 든 메모리 PGlite로 대신한다", async () => {
    const { connectWithFallback } = await import("./db/client");
    const fallback = await connectWithFallback("postgres://user:pw@127.0.0.1:9/none", 500);
    try {
      expect(fallback).toMatchObject({ kind: "pglite", fallback: true });
    } finally {
      await fallback.close();
    }
  });
});
