import { match } from "ts-pattern";
import { z } from "zod";

// 채점 규칙: 사용자 코드의 solution(...args)을 부르고, 돌려준 값을 기대값과 JSON 기준으로 깊이 비교한다.

export const jsonValueSchema: z.ZodType<JsonValue> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export const testCaseSchema = z.object({
  args: z.array(jsonValueSchema).max(10),
  expected: jsonValueSchema,
});

export type TestCase = z.infer<typeof testCaseSchema>;

export const caseStatusSchema = z.enum(["passed", "failed", "error", "timeout"]);
export type CaseStatus = z.infer<typeof caseStatusSchema>;

export const caseResultSchema = z.object({
  status: caseStatusSchema,
  actual: z.string().max(2_000).optional(),
  message: z.string().max(2_000).optional(),
  durationMs: z.number().nonnegative(),
  logs: z.array(z.string().max(500)).max(20).default([]),
});

export type CaseResult = z.infer<typeof caseResultSchema>;

export const verdictSchema = z.enum(["accepted", "wrong", "error", "timeout"]);
export type Verdict = z.infer<typeof verdictSchema>;

/** 키 순서와 상관없이 같은 값이면 같은 문자열이 되도록 정렬해 직렬화한다. */
export function stableStringify(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "number" && !Number.isFinite(value)) return String(value);
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  const entries = Object.entries(value)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
}

export function isSameValue(actual: unknown, expected: unknown): boolean {
  return stableStringify(actual) === stableStringify(expected);
}

/** 사례별 결과를 모아 전체 판정을 낸다. 시간 초과 > 실행 오류 > 오답 순으로 앞선다. */
export function summarize(results: CaseResult[]): {
  verdict: Verdict;
  passed: number;
  total: number;
  durationMs: number;
} {
  const passed = results.filter((r) => r.status === "passed").length;
  const durationMs = Math.round(results.reduce((sum, r) => sum + r.durationMs, 0));
  const verdict: Verdict =
    results.length > 0 && passed === results.length
      ? "accepted"
      : results.some((r) => r.status === "timeout")
        ? "timeout"
        : results.some((r) => r.status === "error")
          ? "error"
          : "wrong";
  return { verdict, passed, total: results.length, durationMs };
}

/** 판정을 화면 문구로 바꾼다. 판정 종류가 늘면 exhaustive()가 타입 검사에서 빠진 경우를 알려 준다. */
export function verdictLabel(verdict: Verdict): string {
  return match(verdict)
    .with("accepted", () => "정답")
    .with("wrong", () => "오답")
    .with("error", () => "실행 오류")
    .with("timeout", () => "시간 초과")
    .exhaustive();
}

/** 사례 하나의 판정 문구. */
export function caseStatusLabel(status: CaseStatus): string {
  return match(status)
    .with("passed", () => "통과")
    .with("failed", () => "실패")
    .with("error", () => "실행 오류")
    .with("timeout", () => "시간 초과")
    .exhaustive();
}
