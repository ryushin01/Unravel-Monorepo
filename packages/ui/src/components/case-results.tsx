import {
  type CaseResult,
  type CaseStatus,
  caseStatusLabel,
  stableStringify,
  type TestCase,
} from "@unravel/domain";
import { match } from "ts-pattern";
import { Badge } from "./badge";
import styles from "./case-results.module.scss";
import { ScrollRegion } from "./scroll-region";

/** 사례 판정별 색. 판정 종류가 늘면 exhaustive()가 빠진 경우를 타입 오류로 알려 준다. */
function caseTone(status: CaseStatus): "ok" | "danger" | "warn" {
  return match<CaseStatus, "ok" | "danger" | "warn">(status)
    .with("passed", () => "ok")
    .with("failed", () => "danger")
    .with("error", "timeout", () => "warn")
    .exhaustive();
}

export type CaseRow = {
  /** 숨은 테스트면 입력·기대값을 보여 주지 않는다. */
  testCase: TestCase | null;
  result: CaseResult | null;
};

export function CaseResults({ rows, caption }: { rows: CaseRow[]; caption: string }) {
  return (
    <ScrollRegion className={styles.wrap} label={caption}>
      <table className={styles.table}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">사례</th>
            <th scope="col">입력</th>
            <th scope="col">기대값</th>
            <th scope="col">실행 결과</th>
            <th scope="col">판정</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ testCase, result }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 사례 순서가 고정된 표
            <tr key={index}>
              <th scope="row">{testCase ? `예시 ${index + 1}` : `숨은 ${index + 1}`}</th>
              <td>
                <code>
                  {testCase ? testCase.args.map((a) => stableStringify(a)).join(", ") : "비공개"}
                </code>
              </td>
              <td>
                <code>{testCase ? stableStringify(testCase.expected) : "비공개"}</code>
              </td>
              <td>
                {result ? (
                  <>
                    <code>
                      {testCase || result.status === "error"
                        ? (result.actual ?? result.message ?? "")
                        : "—"}
                    </code>
                    {testCase && result.logs.length > 0 ? (
                      <details className={styles.logs}>
                        <summary>출력 {result.logs.length}줄</summary>
                        <pre>{result.logs.join("\n")}</pre>
                      </details>
                    ) : null}
                  </>
                ) : (
                  <span className={styles.pending}>대기</span>
                )}
              </td>
              <td>
                {result ? (
                  <span className={styles.verdict}>
                    <Badge tone={caseTone(result.status)}>{caseStatusLabel(result.status)}</Badge>
                    <span className={styles.time}>{result.durationMs.toFixed(1)}ms</span>
                  </span>
                ) : (
                  <span className={styles.pending}>—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </ScrollRegion>
  );
}
