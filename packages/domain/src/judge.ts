// 채점 규칙입니다: 사용자 코드의 solution(...args)을 부르고, 돌려준 값을 기대값과 JSON 기준으로 깊이 비교합니다.
import { match } from "ts-pattern";
import { z } from "zod";

// JSON으로 적을 수 있는 값입니다. 배열·객체 안에 다시 같은 값이 들어가므로 z.lazy로 "자기 자신"을 가리킵니다.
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

// 위 스키마와 같은 뜻의 타입입니다. 재귀하는 타입은 zod가 뽑아 주지 못해 직접 적습니다.
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

// 테스트 사례 하나입니다: 넘길 인자(10개까지)와 기대값.
export const testCaseSchema = z.object({
  args: z.array(jsonValueSchema).max(10),
  expected: jsonValueSchema,
});

export type TestCase = z.infer<typeof testCaseSchema>;

// 사례 하나의 결과 종류입니다: 통과, 실패, 실행 오류, 시간 초과.
export const caseStatusSchema = z.enum(["passed", "failed", "error", "timeout"]);
export type CaseStatus = z.infer<typeof caseStatusSchema>;

// 사례 하나의 결과입니다. 길이 한도를 두어 누군가 아주 큰 값을 보내지 못하게 합니다.
export const caseResultSchema = z.object({
  status: caseStatusSchema,
  actual: z.string().max(2_000).optional(),
  message: z.string().max(2_000).optional(),
  durationMs: z.number().nonnegative(),
  logs: z.array(z.string().max(500)).max(20).default([]),
});

export type CaseResult = z.infer<typeof caseResultSchema>;

// 제출 전체의 판정입니다: 정답, 오답, 실행 오류, 시간 초과.
export const verdictSchema = z.enum(["accepted", "wrong", "error", "timeout"]);
export type Verdict = z.infer<typeof verdictSchema>;

// 값을 글자로 바꿉니다. 객체의 키를 정렬해, 키 순서가 달라도 같은 값이면 같은 글자가 됩니다.
export function stableStringify(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "number" && !Number.isFinite(value)) return String(value);
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  // 값이 undefined인 키는 빼고 키 이름순으로 정렬합니다.
  const entries = Object.entries(value)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(",")}}`;
}

// 두 값이 같은지 글자로 바꿔 견줍니다.
export function isSameValue(actual: unknown, expected: unknown): boolean {
  return stableStringify(actual) === stableStringify(expected);
}

// 사례별 결과를 모아 전체 판정을 냅니다.
export function summarize(results: CaseResult[]): {
  verdict: Verdict;
  passed: number;
  total: number;
  durationMs: number;
} {
  // 통과한 사례 수와 걸린 시간의 합입니다.
  const passed = results.filter((r) => r.status === "passed").length;
  const durationMs = Math.round(results.reduce((sum, r) => sum + r.durationMs, 0));
  // 모두 통과면 정답. 아니면 시간 초과 > 실행 오류 > 오답 순으로 앞선 것을 고릅니다.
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

// 판정을 화면 문구로 바꿉니다. 판정 종류가 늘면 exhaustive()가 빠진 경우를 타입 오류로 알려 줍니다.
export function verdictLabel(verdict: Verdict): string {
  return match(verdict)
    .with("accepted", () => "정답")
    .with("wrong", () => "오답")
    .with("error", () => "실행 오류")
    .with("timeout", () => "시간 초과")
    .exhaustive();
}

// 사례 하나의 결과를 화면 문구로 바꿉니다.
export function caseStatusLabel(status: CaseStatus): string {
  return match(status)
    .with("passed", () => "통과")
    .with("failed", () => "실패")
    .with("error", () => "실행 오류")
    .with("timeout", () => "시간 초과")
    .exhaustive();
}
