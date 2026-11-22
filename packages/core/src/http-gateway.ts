import {
  adminStatsSchema,
  assessmentDetailSchema,
  assessmentSummarySchema,
  attemptSchema,
  attemptViewSchema,
  authResultSchema,
  learnerStatsSchema,
  noteSchema,
  problemDetailSchema,
  problemFullSchema,
  problemSummarySchema,
  sessionUserSchema,
  submissionDetailSchema,
  submissionSchema,
  testCaseSchema,
  userRowSchema,
} from "@unravel/domain";
import { z } from "zod";
import { AppError, type AppErrorCode } from "./errors";
import type { Gateway } from "./gateway";

const errorBodySchema = z.object({
  code: z
    .enum(["UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "VALIDATION", "CONFLICT"])
    .catch("VALIDATION"),
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).default({}),
});

const codeByStatus: Record<number, AppErrorCode> = {
  400: "VALIDATION",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
};

type Token = string | null | undefined;

/** NestJS API(apps/api)를 부르는 게이트웨이. 응답은 모두 zod로 검증한다. */
export const API_TIMEOUT_MS = 3_000;

export function createHttpGateway(
  baseUrl: string,
  {
    fetcher = fetch,
    timeoutMs = API_TIMEOUT_MS,
  }: { fetcher?: typeof fetch; timeoutMs?: number } = {},
): Gateway {
  async function call<T>(
    schema: z.ZodType<T>,
    method: "GET" | "POST" | "PUT" | "PATCH",
    path: string,
    { token, body }: { token?: Token; body?: unknown } = {},
  ): Promise<T> {
    const response = await fetcher(new URL(path, baseUrl), {
      method,
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      // 닿지 않는 API를 오래 기다리지 않는다. 시간 초과는 resilient-gateway가 대체 데이터로 바꾼다.
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json: unknown = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(json);
      if (parsed.success)
        throw new AppError(parsed.data.code, parsed.data.message, parsed.data.fieldErrors);
      const code = codeByStatus[response.status];
      if (code) throw new AppError(code, "요청을 처리하지 못했습니다.");
      throw new Error(`API 오류 ${response.status} ${path}`);
    }
    return schema.parse(json);
  }

  const q = (params: Record<string, unknown>) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
    }
    const text = search.toString();
    return text ? `?${text}` : "";
  };
  const id = encodeURIComponent;
  const filterParams = (filter: unknown) => {
    const parsed = z
      .object({
        q: z.string().optional(),
        level: z.number().optional(),
        tag: z.string().optional(),
      })
      .safeParse(filter ?? {});
    return parsed.success ? parsed.data : {};
  };

  return {
    login: (input) => call(authResultSchema, "POST", "/auth/login", { body: input }),
    demoLogin: (role) => call(authResultSchema, "POST", "/auth/demo", { body: { role } }),
    me: async (token) => {
      if (!token) return null;
      try {
        return await call(sessionUserSchema, "GET", "/auth/me", { token });
      } catch (error) {
        if (error instanceof AppError && error.code === "UNAUTHORIZED") return null;
        throw error;
      }
    },

    listProblems: (filter) =>
      call(z.array(problemSummarySchema), "GET", `/problems${q(filterParams(filter))}`),
    getProblem: (slug) => call(problemDetailSchema, "GET", `/problems/${id(slug)}`),
    getJudgeCases: (token, slug) =>
      call(z.array(testCaseSchema), "GET", `/problems/${id(slug)}/cases`, { token }),
    problemStatuses: (token) =>
      token
        ? call(z.record(z.string(), z.enum(["solved", "tried"])), "GET", "/me/problem-statuses", {
            token,
          })
        : Promise.resolve({}),

    createSubmission: (token, input) =>
      call(submissionSchema, "POST", "/submissions", { token, body: input }),
    listMySubmissions: (token, slug) =>
      call(z.array(submissionSchema), "GET", `/submissions${q({ problem: slug })}`, { token }),
    getSubmission: (token, subId) =>
      call(submissionDetailSchema, "GET", `/submissions/${id(subId)}`, { token }),
    getLearnerStats: (token) => call(learnerStatsSchema, "GET", "/me/stats", { token }),
    getNote: (token, slug) => call(noteSchema, "GET", `/problems/${id(slug)}/note`, { token }),
    saveNote: (token, slug, body) =>
      call(noteSchema, "PUT", `/problems/${id(slug)}/note`, { token, body: { body } }),

    listAssessments: (token) =>
      call(z.array(assessmentSummarySchema), "GET", "/assessments", { token }),
    createAssessment: (token, input) =>
      call(assessmentSummarySchema, "POST", "/assessments", { token, body: input }),
    getAssessment: (token, aid) =>
      call(assessmentDetailSchema, "GET", `/assessments/${id(aid)}`, { token }),
    setAssessmentStatus: (token, aid, status) =>
      call(assessmentSummarySchema, "PATCH", `/assessments/${id(aid)}`, {
        token,
        body: { status },
      }),
    getAssessmentByCode: (code) => call(assessmentSummarySchema, "GET", `/invites/${id(code)}`),
    startAttempt: (token, code) =>
      call(attemptSchema, "POST", `/invites/${id(code)}/attempts`, { token }),
    getAttemptView: (token, attemptId) =>
      call(attemptViewSchema, "GET", `/attempts/${id(attemptId)}`, { token }),
    finishAttempt: (token, attemptId) =>
      call(attemptSchema, "POST", `/attempts/${id(attemptId)}/finish`, { token }),

    adminStats: (token) => call(adminStatsSchema, "GET", "/admin/stats", { token }),
    adminListProblems: (token) =>
      call(z.array(problemSummarySchema), "GET", "/admin/problems", { token }),
    adminGetProblem: (token, pid) =>
      call(problemFullSchema, "GET", `/admin/problems/${id(pid)}`, { token }),
    adminSaveProblem: (token, input) =>
      call(problemFullSchema, "PUT", "/admin/problems", { token, body: input }),
    adminListUsers: (token) => call(z.array(userRowSchema), "GET", "/admin/users", { token }),
    adminListSubmissions: (token) =>
      call(z.array(submissionDetailSchema), "GET", "/admin/submissions", { token }),
  };
}
