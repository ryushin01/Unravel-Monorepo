// 기록된 제출 코드를 검토자(기업 담당자·운영자)의 브라우저 워커에서 다시 채점하는 버튼입니다.
// 채점이 지원자 브라우저에서 이뤄지므로, 기록된 결과가 실제와 같은지 이렇게 확인합니다. 서버는 코드를 실행하지 않습니다.
"use client";

import { type JudgeCases, summarize, verdictLabel } from "@unravel/domain";
import { runCases } from "@unravel/judge";
import { Button, StatusMessage } from "@unravel/ui";
import { useState } from "react";

// 사례를 받아 오는 함수가 돌려주는 모양입니다(@unravel/core의 ActionResult와 같은 모양).
type CasesResult = { ok: true; data: JudgeCases } | { ok: false; message: string };

// recorded는 기록에 남아 있는 결과(통과 수 / 전체 수)입니다.
// loadCases는 그 문제의 예시·숨은 테스트를 받아 오는 함수입니다. 앱마다 서버 액션(정적 데모는 브라우저 함수)을 넘깁니다.
export function RegradeButton({
  slug,
  code,
  recorded,
  loadCases,
}: {
  slug: string;
  code: string;
  recorded: { passed: number; total: number };
  loadCases: (slug: string) => Promise<CasesResult>;
}) {
  // 결과 문구와 색(tone)입니다. 아직 누르지 않았으면 null입니다.
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" | "info" } | null>(
    null,
  );
  // 채점하는 동안 버튼을 막기 위한 상태입니다.
  const [running, setRunning] = useState(false);

  // 버튼을 누르면 실행됩니다.
  const regrade = async () => {
    setRunning(true);
    // 먼저 "진행 중"이라고 알립니다. 아래 StatusMessage가 role="status"라 화면 읽기 프로그램도 읽어 줍니다.
    setMessage({ text: "다시 채점하는 중…", tone: "info" });
    // 숨은 테스트를 포함한 사례를 서버 액션으로 가져옵니다(권한은 서버가 확인합니다).
    const cases = await loadCases(slug);
    // 가져오지 못했으면 이유를 보여 주고 끝냅니다.
    if (!cases.ok) {
      setMessage({ text: cases.message, tone: "danger" });
      setRunning(false);
      return;
    }
    // 워커에서 사례를 하나씩 실행하고(runCases), 결과를 판정·통과 수로 요약합니다(summarize).
    const summary = summarize(
      await runCases({ code, cases: cases.data.cases, timeoutMs: cases.data.timeLimitMs }),
    );
    // 다시 채점한 결과가 기록과 같은지 견줍니다.
    const same = summary.passed === recorded.passed && summary.total === recorded.total;
    setMessage({
      text: `다시 채점: ${verdictLabel(summary.verdict)}, ${summary.total}개 가운데 ${summary.passed}개 통과 — 기록과 ${same ? "같습니다" : "다릅니다"}.`,
      tone: same ? "ok" : "danger",
    });
    setRunning(false);
  };

  return (
    <div>
      {/* 채점 중에는 버튼을 막아 두 번 눌리지 않게 합니다. */}
      <Button size="small" onClick={regrade} disabled={running}>
        브라우저에서 다시 채점
      </Button>
      {/* 처음부터 그려 두는 안내 자리입니다. 내용이 바뀌면 화면 읽기 프로그램이 읽어 줍니다. */}
      <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
    </div>
  );
}
