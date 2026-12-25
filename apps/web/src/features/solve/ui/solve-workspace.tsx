// 풀이 화면입니다. 코드 편집기, 예시 실행, 제출하고 채점, 사례별 결과를 다룹니다.
// 사용자 코드는 서버가 아니라 이 브라우저의 Web Worker에서만 실행합니다.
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
// 레이블 없이 놓는 선택 상자도 공통 화살표를 쓰도록 입력칸 스타일의 클래스만 가져옵니다(컴포넌트까지 끌어오지 않음).
import fieldStyles from "@unravel/ui/field.module.scss";
import { useRouter } from "next/navigation";
// useEffectEvent는 React 19.2에 들어온 훅입니다. Effect 안에서 "가장 최근 값"을 읽되, 그 값이 바뀌어도 Effect를 다시 실행하지 않게 해 줍니다.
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

// 이 컴포넌트가 받는 값입니다.
export type SolveWorkspaceProps = {
  slug: string;
  starterCode: string;
  examples: TestCase[];
  hiddenCount: number;
  // 사례 하나에 주는 시간 제한입니다(밀리초).
  timeLimitMs: number;
  // 학습자로 로그인했을 때만 제출할 수 있습니다.
  canSubmit: boolean;
  // 제출할 수 없는 사람에게 보여 줄 로그인 주소입니다.
  loginHref: string;
  // 코딩 테스트 응시 중이면 응시 id가 옵니다.
  attemptId?: string;
  // 응시를 마쳤거나 시간이 끝나면 true가 되어 편집과 실행을 막습니다.
  locked?: boolean;
  // 제출이 기록된 뒤 부모에게 알리는 함수입니다.
  onSubmitted?: () => void;
};

// 진행 단계입니다. kind로 구별하는 "판별 유니온"이라, 단계마다 필요한 값만 가집니다.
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
  // 작성 중인 코드를 브라우저에 저장할 때 쓰는 이름입니다. 응시 중이면 응시 id를 붙여, 연습 때 쓴 코드와 섞이지 않게 합니다.
  const draftKey = attemptId ? `${attemptId}:${slug}` : slug;
  // 편집기의 코드입니다. 처음에는 시작 코드를 보여 줍니다.
  const [code, setCode] = useState(starterCode);
  // 편집기 글자 크기입니다.
  const [fontSize, setFontSize] = useState(14);
  // 사례별 결과 표의 줄입니다. 처음에는 예시만, 결과 없이(null) 보여 줍니다.
  const [rows, setRows] = useState<CaseRow[]>(
    examples.map((testCase) => ({ testCase, result: null })),
  );
  // 지금 진행 단계입니다.
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });
  // 실행 중인 채점을 멈출 때 쓰는 AbortController입니다. 화면에 보이는 값이 아니라서 ref에 둡니다.
  const abort = useRef<AbortController | null>(null);
  // 제출 뒤 제출 기록 표를 다시 불러오게 할 때 씁니다.
  const queryClient = useQueryClient();
  const router = useRouter();

  // 저장해 둔 코드와 글자 크기를 불러옵니다. 화면이 뜬 뒤에 불러와야 서버가 그린 화면과 어긋나지 않습니다.
  // Effect Event라서 starterCode·examples의 가장 최근 값을 읽지만, 그 값이 바뀌었다고 아래 Effect가 다시 실행되지는 않습니다.
  const restore = useEffectEvent((key: string) => {
    // 저장된 코드가 없으면 시작 코드를 씁니다.
    setCode(readDraft(key) ?? starterCode);
    setFontSize(readEditorFont());
    setRows(examples.map((testCase) => ({ testCase, result: null })));
    setPhase({ kind: "idle" });
  });

  // 문제(draftKey)가 바뀔 때만 초기화합니다.
  // 제출 뒤 router.refresh()로 props 객체(examples 등)가 새로 와도 방금 본 결과를 지우지 않기 위해서입니다.
  useEffect(() => {
    restore(draftKey);
  }, [draftKey]);

  // 화면을 떠날 때 실행 중인 채점을 멈춥니다. Effect가 함수를 돌려주면 그 함수가 정리할 때 실행됩니다.
  useEffect(() => () => abort.current?.abort(), []);

  // 코드를 바꿀 때마다 브라우저에 저장해, 새로 고쳐도 쓰던 코드가 남게 합니다.
  const changeCode = (value: string) => {
    setCode(value);
    writeDraft(draftKey, value);
  };

  // 사례들을 워커에서 실행합니다. visible은 "앞에서 몇 개까지 입력을 보여 줄지"입니다(숨은 테스트의 입력은 보여 주지 않습니다).
  const execute = async (
    cases: TestCase[],
    label: string,
    visible: number,
  ): Promise<CaseResult[] | null> => {
    // 이전 실행이 남아 있으면 멈추고, 이번 실행용 컨트롤러를 새로 만듭니다.
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    // 결과 표를 "아직 결과 없음"으로 다시 채웁니다. 숨은 테스트는 testCase를 null로 두어 입력을 가립니다.
    setRows(
      cases.map((testCase, i) => ({ testCase: i < visible ? testCase : null, result: null })),
    );
    // 진행 중 단계로 바꿉니다.
    setPhase({ kind: "running", done: 0, total: cases.length, label });
    // 워커에서 사례를 하나씩 실행합니다.
    const results = await runCases({
      code,
      cases,
      timeoutMs: timeLimitMs,
      // signal을 넘겨 두면 "멈추기"를 눌렀을 때 실행이 멈춥니다.
      signal: controller.signal,
      // 사례 하나가 끝날 때마다 불립니다. 그 줄의 결과만 바꾸고 진행 수를 올립니다.
      onCase: (index, result) => {
        // 이전 값(prev)을 받아 새 배열을 만드는 방식으로 바꿉니다. 여러 결과가 빠르게 이어져도 빠뜨리지 않습니다.
        setRows((prev) => prev.map((row, i) => (i === index ? { ...row, result } : row)));
        setPhase({ kind: "running", done: index + 1, total: cases.length, label });
      },
    });
    // 도중에 멈췄으면 null을 돌려줘, 부른 쪽이 뒤처리를 하지 않게 합니다.
    return controller.signal.aborted ? null : results;
  };

  // "예시 실행" 버튼입니다. 공개된 예시만 실행하고 기록은 남기지 않습니다.
  const runExamples = async () => {
    const results = await execute(examples, "예시 실행", examples.length);
    if (!results) return;
    // 사례별 결과를 판정과 통과 수로 요약합니다.
    const summary = summarize(results);
    setPhase({
      kind: "done",
      tone: summary.verdict === "accepted" ? "ok" : "danger",
      message: `예시 ${summary.total}개 가운데 ${summary.passed}개 통과. 제출하면 숨은 테스트 ${hiddenCount}개까지 채점합니다.`,
    });
  };

  // "제출하고 채점" 버튼입니다.
  const submit = async () => {
    setPhase({
      kind: "running",
      done: 0,
      total: examples.length + hiddenCount,
      label: "채점 준비",
    });
    // 숨은 테스트를 포함한 사례를 서버 액션으로 받아옵니다.
    const cases = await fetchCasesAction(slug);
    // 받아오지 못했으면 이유를 보여 주고 끝냅니다.
    if (!cases.ok) {
      setPhase({ kind: "done", tone: "danger", message: cases.message });
      return;
    }
    // 받아온 사례를 워커에서 실행합니다. 입력은 예시 개수까지만 보여 줍니다.
    const results = await execute(cases.data.cases, "채점", examples.length);
    if (!results) return;
    // 사례별 결과를 서버에 보내 기록합니다. 판정은 서버가 결과로 다시 계산합니다.
    const saved = await submitAction({ problemSlug: slug, code, results, attemptId });
    // 채점은 됐지만 기록에 실패한 경우를 구별해 알려 줍니다.
    if (!saved.ok) {
      setPhase({
        kind: "done",
        tone: "danger",
        message: `채점은 끝났지만 기록하지 못했습니다: ${saved.message}`,
      });
      return;
    }
    // 서버가 계산한 판정으로 결과 문구를 만듭니다.
    const { verdict, passed, total } = saved.data;
    setPhase({
      kind: "done",
      tone: verdict === "accepted" ? "ok" : "danger",
      message: `${verdictLabel(verdict)} — ${total}개 가운데 ${passed}개 통과. 제출 기록에 저장했습니다.`,
    });
    // 제출 기록 표(SubmissionHistory)가 쓰는 캐시를 무효로 만들어 다시 불러오게 합니다.
    await queryClient.invalidateQueries({ queryKey: ["submissions", slug] });
    // 부모에게 알리고(응시 화면은 점수를 새로 고칩니다), 서버 데이터(정답률 등)도 다시 읽습니다.
    onSubmitted?.();
    router.refresh();
  };

  // 실행 중에는 버튼을 막습니다.
  const running = phase.kind === "running";
  // 진행 단계를 안내 문구로 바꿉니다. match(...).exhaustive()는 단계를 하나라도 빠뜨리면 타입 오류로 알려 줍니다.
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
        {/* <label>로 감싸면 글자("글자 크기")와 선택 상자가 연결됩니다. */}
        <label className={styles.fontPicker}>
          <span>글자 크기</span>
          <select
            className={fieldStyles.select}
            value={fontSize}
            // 고른 값을 숫자로 바꿔 반영하고, 쿠키에 저장해 다음에도 같은 크기로 보이게 합니다.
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
        {/* 쓰던 코드를 지우고 시작 코드로 돌아갑니다. */}
        <Button
          variant="quiet"
          size="small"
          onClick={() => changeCode(starterCode)}
          disabled={running || locked}
        >
          시작 코드로 되돌리기
        </Button>
      </div>

      {/* 코드 편집기입니다. 잠긴 상태에서는 읽기만 됩니다. */}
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
        {/* 제출할 수 있으면 제출 버튼을, 아니면 로그인 링크를 보여 줍니다. */}
        {canSubmit ? (
          <Button variant="primary" onClick={submit} disabled={running || locked}>
            제출하고 채점
          </Button>
        ) : (
          <a className={buttonClass({ variant: "primary" })} href={loginHref}>
            로그인하고 제출하기
          </a>
        )}
        {/* 실행 중일 때만 "멈추기" 버튼을 보여 줍니다. */}
        {running ? (
          <Button variant="quiet" onClick={() => abort.current?.abort()}>
            멈추기
          </Button>
        ) : null}
      </div>

      {/* 진행 상황과 결과를 알리는 자리입니다. 처음부터 그려 두어 내용이 바뀌면 화면 읽기 프로그램이 읽어 줍니다. */}
      <StatusMessage tone={status.tone}>{status.text}</StatusMessage>

      {/* 사례별 결과 표입니다. */}
      <CaseResults rows={rows} caption="테스트 결과" />
      <p className={styles.note}>
        코드는 이 브라우저 안의 격리된 Web Worker에서만 실행됩니다. 서버는 코드를 실행하지 않으며,
        워커는 네트워크·저장소에 닿지 못하고 사례마다 {formatTimeLimit(timeLimitMs)}가 지나면
        멈춥니다.
      </p>
    </div>
  );
}
