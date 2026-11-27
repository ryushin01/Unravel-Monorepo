import {
  type ApiPaths,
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
import createClient from "openapi-fetch";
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

/** openapi-fetch가 돌려주는 결과 중 이 게이트웨이가 쓰는 부분 */
type ApiResult = { data?: unknown; error?: unknown; response: Response };

/** NestJS API(apps/api)를 부르는 게이트웨이. 경로는 apps/api/openapi.json 명세의 타입으로 묶고, 응답은 모두 zod로 검증한다. */
export const API_TIMEOUT_MS = 3_000;

export function createHttpGateway(
  baseUrl: string,
  {
    fetcher = fetch,
    timeoutMs = API_TIMEOUT_MS,
  }: { fetcher?: typeof fetch; timeoutMs?: number } = {},
): Gateway {
  const client = createClient<ApiPaths>({
    // 예전처럼 new URL(경로, baseUrl)과 같게 출처(origin)만 쓴다. API_URL 뒤의 경로는 붙이지 않는다.
    baseUrl: new URL(baseUrl).origin,
    fetch: (request) => fetcher(request),
    headers: { Accept: "application/json" },
  });

  /** 요청마다 새로 만드는 공통 옵션. 토큰이 있을 때만 Authorization을 붙인다. */
  const init = (
    token?: Token,
  ): { headers: Record<string, string>; cache: RequestCache; signal: AbortSignal } => ({
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
    // 닿지 않는 API를 오래 기다리지 않는다. 시간 초과는 resilient-gateway가 대체 데이터로 바꾼다.
    signal: AbortSignal.timeout(timeoutMs),
  });

  async function parse<T>(schema: z.ZodType<T>, pending: Promise<ApiResult>): Promise<T> {
    const { data, error, response } = await pending;
    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(error);
      if (parsed.success)
        throw new AppError(parsed.data.code, parsed.data.message, parsed.data.fieldErrors);
      const code = codeByStatus[response.status];
      if (code) throw new AppError(code, "요청을 처리하지 못했습니다.");
      const url = response.url ? new URL(response.url) : null;
      throw new Error(`API 오류 ${response.status} ${url ? url.pathname + url.search : ""}`.trim());
    }
    return schema.parse(data ?? null);
  }

  /** 빈 값은 보내지 않는다(예전 쿼리 문자열 규칙과 같음). */
  const query = <K extends string>(
    params: Partial<Record<K, unknown>>,
  ): Partial<Record<K, string>> => {
    const result: Partial<Record<K, string>> = {};
    for (const key in params) {
      const value = params[key];
      if (value !== undefined && value !== null && value !== "") result[key] = String(value);
    }
    return result;
  };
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
    login: (input) =>
      parse(authResultSchema, client.POST("/auth/login", { ...init(), body: input })),
    demoLogin: (role) =>
      parse(authResultSchema, client.POST("/auth/demo", { ...init(), body: { role } })),
    me: async (token) => {
      if (!token) return null;
      try {
        return await parse(sessionUserSchema, client.GET("/auth/me", init(token)));
      } catch (error) {
        if (error instanceof AppError && error.code === "UNAUTHORIZED") return null;
        throw error;
      }
    },

    listProblems: (filter) =>
      parse(
        z.array(problemSummarySchema),
        client.GET("/problems", { ...init(), params: { query: query(filterParams(filter)) } }),
      ),
    getProblem: (slug) =>
      parse(
        problemDetailSchema,
        client.GET("/problems/{slug}", { ...init(), params: { path: { slug } } }),
      ),
    getJudgeCases: (token, slug) =>
      parse(
        z.array(testCaseSchema),
        client.GET("/problems/{slug}/cases", { ...init(token), params: { path: { slug } } }),
      ),
    problemStatuses: (token) =>
      token
        ? parse(
            z.record(z.string(), z.enum(["solved", "tried"])),
            client.GET("/me/problem-statuses", init(token)),
          )
        : Promise.resolve({}),

    createSubmission: (token, input) =>
      parse(submissionSchema, client.POST("/submissions", { ...init(token), body: input })),
    listMySubmissions: (token, slug) =>
      parse(
        z.array(submissionSchema),
        client.GET("/submissions", { ...init(token), params: { query: query({ problem: slug }) } }),
      ),
    getSubmission: (token, id) =>
      parse(
        submissionDetailSchema,
        client.GET("/submissions/{id}", { ...init(token), params: { path: { id } } }),
      ),
    getLearnerStats: (token) => parse(learnerStatsSchema, client.GET("/me/stats", init(token))),
    getNote: (token, slug) =>
      parse(
        noteSchema,
        client.GET("/problems/{slug}/note", { ...init(token), params: { path: { slug } } }),
      ),
    saveNote: (token, slug, body) =>
      parse(
        noteSchema,
        client.PUT("/problems/{slug}/note", {
          ...init(token),
          params: { path: { slug } },
          body: { body },
        }),
      ),

    listAssessments: (token) =>
      parse(z.array(assessmentSummarySchema), client.GET("/assessments", init(token))),
    createAssessment: (token, input) =>
      parse(assessmentSummarySchema, client.POST("/assessments", { ...init(token), body: input })),
    getAssessment: (token, id) =>
      parse(
        assessmentDetailSchema,
        client.GET("/assessments/{id}", { ...init(token), params: { path: { id } } }),
      ),
    setAssessmentStatus: (token, id, status) =>
      parse(
        assessmentSummarySchema,
        client.PATCH("/assessments/{id}", {
          ...init(token),
          params: { path: { id } },
          body: { status },
        }),
      ),
    getAssessmentByCode: (code) =>
      parse(
        assessmentSummarySchema,
        client.GET("/invites/{code}", { ...init(), params: { path: { code } } }),
      ),
    startAttempt: (token, code) =>
      parse(
        attemptSchema,
        client.POST("/invites/{code}/attempts", { ...init(token), params: { path: { code } } }),
      ),
    getAttemptView: (token, id) =>
      parse(
        attemptViewSchema,
        client.GET("/attempts/{id}", { ...init(token), params: { path: { id } } }),
      ),
    finishAttempt: (token, id) =>
      parse(
        attemptSchema,
        client.POST("/attempts/{id}/finish", { ...init(token), params: { path: { id } } }),
      ),

    adminStats: (token) => parse(adminStatsSchema, client.GET("/admin/stats", init(token))),
    adminListProblems: (token) =>
      parse(z.array(problemSummarySchema), client.GET("/admin/problems", init(token))),
    adminGetProblem: (token, id) =>
      parse(
        problemFullSchema,
        client.GET("/admin/problems/{id}", { ...init(token), params: { path: { id } } }),
      ),
    adminSaveProblem: (token, input) =>
      parse(problemFullSchema, client.PUT("/admin/problems", { ...init(token), body: input })),
    adminListUsers: (token) =>
      parse(z.array(userRowSchema), client.GET("/admin/users", init(token))),
    adminListSubmissions: (token) =>
      parse(z.array(submissionDetailSchema), client.GET("/admin/submissions", init(token))),
  };
}
