"use client";

import { summarize, verdictLabel } from "@unravel/domain";
import { runCases } from "@unravel/judge";
import { Button, StatusMessage } from "@unravel/ui";
import { useState } from "react";
import { reviewCasesAction } from "../api/regrade-actions";

/**
 * 지원자가 제출한 코드를 검토자의 브라우저 워커에서 다시 채점한다.
 * 채점이 지원자 브라우저에서 이뤄지므로, 기록된 결과가 맞는지 이렇게 확인한다.
 */
export function RegradeButton({
  slug,
  code,
  recorded,
}: {
  slug: string;
  code: string;
  recorded: { passed: number; total: number };
}) {
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" | "info" } | null>(
    null,
  );
  const [running, setRunning] = useState(false);

  const regrade = async () => {
    setRunning(true);
    setMessage({ text: "다시 채점하는 중…", tone: "info" });
    const cases = await reviewCasesAction(slug);
    if (!cases.ok) {
      setMessage({ text: cases.message, tone: "danger" });
      setRunning(false);
      return;
    }
    const summary = summarize(
      await runCases({ code, cases: cases.data.cases, timeoutMs: cases.data.timeLimitMs }),
    );
    const same = summary.passed === recorded.passed && summary.total === recorded.total;
    setMessage({
      text: `다시 채점: ${verdictLabel(summary.verdict)}, ${summary.total}개 가운데 ${summary.passed}개 통과 — 기록과 ${same ? "같습니다" : "다릅니다"}.`,
      tone: same ? "ok" : "danger",
    });
    setRunning(false);
  };

  return (
    <div>
      <Button size="small" onClick={regrade} disabled={running}>
        브라우저에서 다시 채점
      </Button>
      <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
    </div>
  );
}
