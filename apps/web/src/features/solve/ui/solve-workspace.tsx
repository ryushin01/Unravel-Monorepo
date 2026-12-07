"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  type CaseResult,
  formatTimeLimit,
  summarize,
  type TestCase,
  verdictLabel,
} from "@unravel/domain";
import { runCases } from "@unravel/judge";
import {
  Button,
  buttonClass,
  CaseResults,
  type CaseRow,
  CodeEditor,
  StatusMessage,
} from "@unravel/ui";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { match } from "ts-pattern";
import {
  EDITOR_FONT_SIZES,
  readDraft,
  readEditorFont,
  writeDraft,
  writeEditorFont,
} from "@/shared/lib";
import { fetchCasesAction, submitAction } from "../api/actions";
import styles from "./solve.module.scss";

export type SolveWorkspaceProps = {
  slug: string;
  starterCode: string;
  examples: TestCase[];
  hiddenCount: number;
  /** 사례 하나의 시간 제한(밀리초) */
  timeLimitMs: number;
  /** 학습자로 로그인했을 때만 제출할 수 있다. */
  canSubmit: boolean;
  loginHref: string;
  attemptId?: string;
  locked?: boolean;
  onSubmitted?: () => void;
};

type Phase =
  | { kind: "idle" }
  | { kind: "running"; done: number; total: number; label: string }
  | { kind: "done"; message: string; tone: "ok" | "danger" | "info" };

export function SolveWorkspace({
  slug,
  starterCode,
  examples,
  hiddenCount,
  timeLimitMs,
  canSubmit,
  loginHref,
  attemptId,
  locked = false,
  onSubmitted,
}: SolveWorkspaceProps) {
  const draftKey = attemptId ? `${attemptId}:${slug}` : slug;
  const [code, setCode] = useState(starterCode);
  const [fontSize, setFontSize] = useState(14);
  const [rows, setRows] = useState<CaseRow[]>(
    examples.map((testCase) => ({ testCase, result: null })),
  );
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  const abort = useRef<AbortController | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();

  // 저장해 둔 코드와 글자 크기는 화면이 뜬 뒤 불러온다(서버 렌더링과 어긋나지 않게).
  // Effect Event라서 starterCode·examples의 가장 최근 값을 읽지만, 그 값이 바뀌었다고 다시 실행되지는 않는다.
  const restore = useEffectEvent((key: string) => {
    setCode(readDraft(key) ?? starterCode);
    setFontSize(readEditorFont());
    setRows(examples.map((testCase) => ({ testCase, result: null })));
    setPhase({ kind: "idle" });
  });

  // 제출 뒤 router.refresh()로 props 객체가 새로 와도 결과를 지우지 않도록 문제(draftKey)가 바뀔 때만 초기화한다.
  useEffect(() => {
    restore(draftKey);
  }, [draftKey]);

  useEffect(() => () => abort.current?.abort(), []);

  const changeCode = (value: string) => {
    setCode(value);
    writeDraft(draftKey, value);
  };

  const execute = async (
    cases: TestCase[],
    label: string,
    visible: number,
  ): Promise<CaseResult[] | null> => {
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    setRows(
      cases.map((testCase, i) => ({ testCase: i < visible ? testCase : null, result: null })),
    );
    setPhase({ kind: "running", done: 0, total: cases.length, label });
    const results = await runCases({
      code,
      cases,
      timeoutMs: timeLimitMs,
      signal: controller.signal,
      onCase: (index, result) => {
        setRows((prev) => prev.map((row, i) => (i === index ? { ...row, result } : row)));
        setPhase({ kind: "running", done: index + 1, total: cases.length, label });
      },
    });
    return controller.signal.aborted ? null : results;
  };

  const runExamples = async () => {
    const results = await execute(examples, "예시 실행", examples.length);
    if (!results) return;
    const summary = summarize(results);
    setPhase({
      kind: "done",
      tone: summary.verdict === "accepted" ? "ok" : "danger",
      message: `예시 ${summary.total}개 가운데 ${summary.passed}개 통과. 제출하면 숨은 테스트 ${hiddenCount}개까지 채점합니다.`,
    });
  };

  const submit = async () => {
    setPhase({
      kind: "running",
      done: 0,
      total: examples.length + hiddenCount,
      label: "채점 준비",
    });
    const cases = await fetchCasesAction(slug);
    if (!cases.ok) {
      setPhase({ kind: "done", tone: "danger", message: cases.message });
      return;
    }
    const results = await execute(cases.data.cases, "채점", examples.length);
    if (!results) return;
    const saved = await submitAction({ problemSlug: slug, code, results, attemptId });
    if (!saved.ok) {
      setPhase({
        kind: "done",
        tone: "danger",
        message: `채점은 끝났지만 기록하지 못했습니다: ${saved.message}`,
      });
      return;
    }
    const { verdict, passed, total } = saved.data;
    setPhase({
      kind: "done",
      tone: verdict === "accepted" ? "ok" : "danger",
      message: `${verdictLabel(verdict)} — ${total}개 가운데 ${passed}개 통과. 제출 기록에 저장했습니다.`,
    });
    await queryClient.invalidateQueries({ queryKey: ["submissions", slug] });
    onSubmitted?.();
    router.refresh();
  };

  const running = phase.kind === "running";
  // 진행 단계가 늘면 exhaustive()가 안내 문구를 정하지 않은 단계를 타입 오류로 알려 준다.
  const status = match<Phase, { tone: "info" | "ok" | "danger"; text: string | null }>(phase)
    .with({ kind: "idle" }, () => ({ tone: "info", text: null }))
    .with({ kind: "running" }, (p) => ({
      tone: "info",
      text: `${p.label} 중… ${p.done}/${p.total}`,
    }))
    .with({ kind: "done" }, (p) => ({ tone: p.tone, text: p.message }))
    .exhaustive();

  return (
    <div className={styles.workspace}>
      <div className={styles.toolbar}>
        <label className={styles.fontPicker}>
          <span>글자 크기</span>
          <select
            value={fontSize}
            onChange={(event) => {
              const size = Number(event.target.value);
              setFontSize(size);
              writeEditorFont(size);
            }}
          >
            {EDITOR_FONT_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}px
              </option>
            ))}
          </select>
        </label>
        <Button
          variant="quiet"
          size="small"
          onClick={() => changeCode(starterCode)}
          disabled={running || locked}
        >
          시작 코드로 되돌리기
        </Button>
      </div>

      <CodeEditor
        label="풀이 코드 (JavaScript)"
        value={code}
        onChange={changeCode}
        fontSize={fontSize}
        readOnly={locked}
      />

      <div className={styles.actions}>
        <Button onClick={runExamples} disabled={running || locked}>
          예시 실행
        </Button>
        {canSubmit ? (
          <Button variant="primary" onClick={submit} disabled={running || locked}>
            제출하고 채점
          </Button>
        ) : (
          <a className={buttonClass({ variant: "primary" })} href={loginHref}>
            로그인하고 제출하기
          </a>
        )}
        {running ? (
          <Button variant="quiet" onClick={() => abort.current?.abort()}>
            멈추기
          </Button>
        ) : null}
      </div>

      <StatusMessage tone={status.tone}>{status.text}</StatusMessage>

      <CaseResults rows={rows} caption="테스트 결과" />
      <p className={styles.note}>
        코드는 이 브라우저 안의 격리된 Web Worker에서만 실행됩니다. 서버는 코드를 실행하지 않으며,
        워커는 네트워크·저장소에 닿지 못하고 사례마다 {formatTimeLimit(timeLimitMs)}가 지나면
        멈춥니다.
      </p>
    </div>
  );
}
