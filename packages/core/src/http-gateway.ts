// NestJS API(apps/api)를 부르는 창구(Gateway)의 HTTP 구현입니다.
// 주소는 apps/api/openapi.json 명세에서 만든 타입으로 묶여 있어 틀리면 타입 오류가 나고, 응답은 모두 zod로 검증합니다.
import {
  type ApiPaths,
  adminStatsSchema,
  assessmentDetailSchema,
  assessmentSummarySchema,
  attemptSchema,
  attemptViewSchema,
  authResultSchema,
  judgeCasesSchema,
  learnerStatsSchema,
  noteSchema,
  problemDetailSchema,
  problemFullSchema,
  problemSummarySchema,
  sessionUserSchema,
  submissionDetailSchema,
  submissionSchema,
  userRowSchema,
} from "@unravel/domain";
import createClient from "openapi-fetch";
import { z } from "zod";
import { AppError, type AppErrorCode } from "./errors";
import type { Gateway } from "./gateway";

// API가 오류일 때 돌려주는 본문의 모양입니다. 모르는 코드는 VALIDATION으로 봅니다(.catch).
const errorBodySchema = z.object({
  code: z
    .enum(["UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "VALIDATION", "CONFLICT"])
    .catch("VALIDATION"),
  message: z.string(),
  fieldErrors: z.record(z.string(), z.string()).default({}),
});

// 본문을 읽지 못했을 때 상태 코드로 오류 종류를 정하는 표입니다.
const codeByStatus: Record<number, AppErrorCode> = {
  400: "VALIDATION",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
};

type Token = string | null | undefined;

// openapi-fetch가 돌려주는 결과 가운데 이 파일이 쓰는 부분입니다.
type ApiResult = { data?: unknown; error?: unknown; response: Response };

// API가 이 시간(3초) 안에 답하지 않으면 포기합니다.
export const API_TIMEOUT_MS = 3_000;

// 창구를 만듭니다. fetcher와 timeoutMs는 테스트에서 바꿔 넣을 수 있습니다.
export function createHttpGateway(
  baseUrl: string,
  {
    fetcher = fetch,
    timeoutMs = API_TIMEOUT_MS,
  }: { fetcher?: typeof fetch; timeoutMs?: number } = {},
): Gateway {
  // openapi-fetch 클라이언트입니다. <ApiPaths>를 주면 client.GET("/problems/{slug}")처럼 주소와 매개변수에 타입이 붙습니다.
  const client = createClient<ApiPaths>({
    // 주소의 출처(origin, 예: https://api.example.com)만 씁니다. API_URL 뒤에 경로가 붙어 있어도 붙이지 않습니다.
    baseUrl: new URL(baseUrl).origin,
    // 실제 요청은 넘겨받은 fetcher로 보냅니다(테스트는 가짜 fetch를 넣습니다).
    fetch: (request) => fetcher(request),
    headers: { Accept: "application/json" },
  });

  // 요청마다 새로 만드는 공통 옵션입니다.
  const init = (
    token?: Token,
  ): { headers: Record<string, string>; cache: RequestCache; signal: AbortSignal } => ({
    // 토큰이 있을 때만 Authorization 헤더를 붙입니다.
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    // 응답을 캐시하지 않습니다.
    cache: "no-store",
    // 닿지 않는 API를 오래 기다리지 않습니다. 시간 초과는 resilient-gateway가 대체 데이터로 바꿉니다.
    signal: AbortSignal.timeout(timeoutMs),
  });

  // 응답을 확인하고 zod로 검증해 돌려줍니다.
  async function parse<T>(schema: z.ZodType<T>, pending: Promise<ApiResult>): Promise<T> {
    const { data, error, response } = await pending;
    // 실패 응답이면 API가 보낸 오류 본문을 읽어 같은 AppError로 다시 던집니다. 화면은 로컬 창구일 때와 같은 오류를 받습니다.
    if (!response.ok) {
      const parsed = errorBodySchema.safeParse(error);
      if (parsed.success)
        throw new AppError(parsed.data.code, parsed.data.message, parsed.data.fieldErrors);
      // 본문을 읽지 못했으면 상태 코드로 종류를 정합니다.
      const code = codeByStatus[response.status];
      if (code) throw new AppError(code, "요청을 처리하지 못했습니다.");
      // 그것도 아니면(500 등) 일반 오류로 던집니다. resilient-gateway가 이 경우를 "끊김"으로 보고 대신합니다.
      const url = response.url ? new URL(response.url) : null;
      throw new Error(`API 오류 ${response.status} ${url ? url.pathname + url.search : ""}`.trim());
    }
    // 성공 응답도 "밖에서 온 값"이라 스키마로 확인한 뒤에야 타입을 믿습니다.
    return schema.parse(data ?? null);
  }

  // 주소의 ? 뒤에 붙일 값을 만듭니다. 빈 값은 보내지 않습니다.
  const query = <K extends string>(
    params: Partial<Record<K, unknown>>,
  ): Partial<Record<K, string>> => {
    const result: Partial<Record<K, string>> = {};
    for (const key in params) {
      const value = params[key];
      // 비어 있지 않은 값만 글자로 바꿔 담습니다.
      if (value !== undefined && value !== null && value !== "") result[key] = String(value);
    }
    return result;
  };
  // 검색 조건의 모양을 확인합니다. 이상하면 조건 없이 보냅니다.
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

  // 창구의 함수마다 "어느 주소를 어떤 메서드로 부르고, 응답을 어떤 스키마로 확인하는지"를 적습니다.
  return {
    login: (input) =>
      parse(authResultSchema, client.POST("/auth/login", { ...init(), body: input })),
    demoLogin: (role) =>
      parse(authResultSchema, client.POST("/auth/demo", { ...init(), body: { role } })),
    // 토큰이 없으면 요청하지 않고 null을 돌려줍니다. 토큰이 틀렸을 때(401)도 오류 대신 null입니다.
    me: async (token) => {
      if (!token) return null;
      try {
        return await parse(sessionUserSchema, client.GET("/auth/me", init(token)));
      } catch (error) {
        // 만료되거나 틀린 토큰은 "로그인하지 않음"으로 봅니다. 다른 오류는 그대로 던집니다.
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
        judgeCasesSchema,
        client.GET("/problems/{slug}/cases", { ...init(token), params: { path: { slug } } }),
      ),
    // 로그인하지 않았으면 요청하지 않고 빈 객체를 돌려줍니다.
    problemStatuses: (token) =>
      token
        ? parse(
            z.record(z.string(), z.enum(["solved", "tried"])),
            client.GET("/me/problem-statuses", init(token)),
          )
        : Promise.resolve({}),

    // 제출·학습 통계·노트입니다.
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

    // 코딩 테스트와 응시입니다.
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

    // 백오피스(운영자) 기능입니다.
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
