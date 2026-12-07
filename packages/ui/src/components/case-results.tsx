// 사례별 채점 결과 표입니다.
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

// 사례 결과를 색의 뜻으로 바꿉니다. 종류가 늘면 exhaustive()가 빠진 경우를 타입 오류로 알려 줍니다.
function caseTone(status: CaseStatus): "ok" | "danger" | "warn" {
  return match<CaseStatus, "ok" | "danger" | "warn">(status)
    .with("passed", () => "ok")
    .with("failed", () => "danger")
    .with("error", "timeout", () => "warn")
    .exhaustive();
}

// 표의 한 줄입니다.
export type CaseRow = {
  // 숨은 테스트면 null입니다. 입력과 기대값을 보여 주지 않습니다.
  testCase: TestCase | null;
  // 아직 실행하지 않았으면 null입니다.
  result: CaseResult | null;
};

export function CaseResults({ rows, caption }: { rows: CaseRow[]; caption: string }) {
  return (
    // 표가 넓어 좁은 화면에서 넘칠 수 있으므로 스크롤 영역으로 감쌉니다.
    <ScrollRegion className={styles.wrap} label={caption}>
      <table className={styles.table}>
        {/* caption은 표의 이름입니다. */}
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            {/* 열 제목에는 scope="col"을 붙여 아래 칸과 연결합니다. */}
            <th scope="col">사례</th>
            <th scope="col">입력</th>
            <th scope="col">기대값</th>
            <th scope="col">실행 결과</th>
            <th scope="col">판정</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ testCase, result }, index) => (
            // 사례는 순서가 바뀌지 않으므로 순번을 key로 써도 됩니다(그 이유를 biome-ignore에 적어 두었습니다).
            // biome-ignore lint/suspicious/noArrayIndexKey: 사례 순서가 고정된 표
            <tr key={index}>
              {/* 줄의 제목 칸입니다. 예시인지 숨은 테스트인지 알려 줍니다. */}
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
                {/* 결과가 있으면 돌려준 값(또는 오류 문구)을, 아직이면 "대기"를 보여 줍니다. */}
                {result ? (
                  <>
                    <code>
                      {/* 숨은 테스트는 돌려준 값도 가립니다. 오류 문구는 고치는 데 필요하므로 보여 줍니다. */}
                      {testCase || result.status === "error"
                        ? (result.actual ?? result.message ?? "")
                        : "—"}
                    </code>
                    {/* console.log 출력이 있으면 접어서 보여 줍니다. <details>는 자바스크립트 없이 접고 펼치는 요소입니다. */}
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
                {/* 판정은 색과 글자로 함께 보여 주고, 걸린 시간을 붙입니다. */}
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
