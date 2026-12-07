// 문제·해설 편집기입니다. 기본 정보, 문제 설명, 테스트, 단계별 해설, 모범 답안 해설을 한 폼에서 고칩니다.
// 저장하기 전에 참고 풀이를 브라우저 워커에서 돌려, 적어 둔 테스트의 기대값이 맞는지 확인할 수 있습니다.
"use client";

import {
  DEFAULT_MEMORY_LIMIT_MB,
  DEFAULT_TIME_LIMIT_MS,
  type Editorial,
  formatTimeLimit,
  LEVELS,
  levelLabel,
  type ModelAnswer,
  markdown,
  type ProblemFull,
  summarize,
  type TestCase,
  testCaseSchema,
  toMarkdownSource,
  verdictLabel,
} from "@unravel/domain";
import { runCases } from "@unravel/judge";
import {
  Button,
  CodeEditor,
  Panel,
  SelectField,
  StatusMessage,
  TextAreaField,
  TextField,
} from "@unravel/ui";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { z } from "zod";
import { splitList } from "@/shared/lib";
import { saveProblemAction } from "../api/problem-actions";
import styles from "./editor.module.scss";
import { MarkdownField } from "./markdown-field";

// 편집 중인 단계 하나입니다. 본문은 마크다운 원문 글자로 다룹니다(옛 Tiptap JSON은 불러올 때 마크다운으로 바꿉니다).
// key는 화면에서만 쓰는 이름표입니다. 순서를 바꾸거나 지워도 React가 같은 단계를 알아봅니다.
type StepDraft = { key: string; title: string; body: string };

// 테스트 사례 배열의 모양입니다(zod 스키마).
const casesSchema = z.array(testCaseSchema);

// 입력칸에 적은 JSON 글자를 테스트 사례 배열로 바꿉니다. 성공과 실패를 ok로 구별해 돌려줍니다.
function parseCases(
  text: string,
): { ok: true; value: TestCase[] } | { ok: false; message: string } {
  // JSON.parse는 문법이 틀리면 오류를 던지므로 try로 감쌉니다.
  try {
    // 문법은 맞아도 모양이 틀릴 수 있어 zod로 한 번 더 확인합니다.
    const parsed = casesSchema.safeParse(JSON.parse(text));
    return parsed.success
      ? { ok: true, value: parsed.data }
      : { ok: false, message: '[{ "args": [...], "expected": ... }] 모양이어야 합니다.' };
    // 여기로 오면 JSON 문법 자체가 틀린 것입니다.
  } catch {
    return { ok: false, message: "JSON 문법이 올바르지 않습니다." };
  }
}

// 테스트 사례 배열을 "한 줄에 사례 하나"로 보기 좋게 적습니다. JSON.stringify의 기본 들여쓰기보다 짧아 편집하기 쉽습니다.
const pretty = (cases: TestCase[]) =>
  `[\n${cases.map((c) => `  ${JSON.stringify(c)}`).join(",\n")}\n]`;

// 단계의 key를 만드는 번호입니다. 컴포넌트 밖에 있어 다시 그려져도 이어서 올라갑니다.
let nextKey = 0;
const newKey = () => `step-${++nextKey}`;

// 새 문제를 만들 때의 빈 틀입니다.
const blank: ProblemFull = {
  id: "",
  slug: "",
  title: "",
  level: 1,
  tags: [],
  summary: "",
  published: false,
  acceptedCount: 0,
  submissionCount: 0,
  statement: markdown(""),
  // 학습자가 처음 보게 될 시작 코드의 기본값입니다.
  starterCode: "function solution() {\n  // 여기에 풀이를 작성하세요.\n  return null;\n}\n",
  examples: [{ args: [1], expected: 1 }],
  hiddenTests: [],
  steps: [{ title: "문제 다시 읽기", body: markdown("") }],
  hiddenCount: 0,
  referenceSolution: "function solution(x) {\n  return x;\n}\n",
  timeLimitMs: DEFAULT_TIME_LIMIT_MS,
  memoryLimitMb: DEFAULT_MEMORY_LIMIT_MB,
  editorial: null,
  updatedAt: "",
};

// 코드 글자를 "JavaScript 모범 답안" 모양으로 감쌉니다.
const javascriptAnswer = (code: string): ModelAnswer => ({ language: "javascript", code });

// 해설을 새로 쓸 때의 빈 틀입니다. 모범 답안은 참고 풀이를 그대로 넣어 시작합니다.
const blankEditorial = (reference: string): Editorial => ({
  approach: markdown(""),
  keyIdea: markdown(""),
  timeComplexity: "O(n)",
  spaceComplexity: "O(1)",
  complexityNote: "",
  pitfalls: [],
  modelAnswers: [javascriptAnswer(reference)],
});

// initial이 있으면 고치기, 없으면 새로 만들기입니다.
export function ProblemEditor({ initial }: { initial?: ProblemFull }) {
  // 처음 값의 출처입니다.
  const source = initial ?? blank;
  const router = useRouter();
  // 입력칸마다 state 하나씩입니다. 숫자·목록도 입력칸에서는 글자로 다루고, 저장할 때 원래 모양으로 바꿉니다.
  const [title, setTitle] = useState(source.title);
  const [slug, setSlug] = useState(source.slug);
  const [level, setLevel] = useState(String(source.level));
  // 태그 배열은 "a, b, c"처럼 쉼표로 이은 글자로 편집합니다.
  const [tags, setTags] = useState(source.tags.join(", "));
  const [summary, setSummary] = useState(source.summary);
  const [published, setPublished] = useState(source.published);
  // 본문은 마크다운 원문 글자로 꺼냅니다.
  const [statement, setStatement] = useState(toMarkdownSource(source.statement));
  const [starterCode, setStarterCode] = useState(source.starterCode);
  // 테스트 사례는 JSON 글자로 편집합니다.
  const [examples, setExamples] = useState(pretty(source.examples));
  const [hidden, setHidden] = useState(pretty(source.hiddenTests));
  // 단계마다 화면용 key를 붙여 둡니다.
  const [steps, setSteps] = useState<StepDraft[]>(
    source.steps.map((s) => ({ key: newKey(), title: s.title, body: toMarkdownSource(s.body) })),
  );
  const [reference, setReference] = useState(source.referenceSolution);
  const [timeLimit, setTimeLimit] = useState(String(source.timeLimitMs));
  const [memoryLimit, setMemoryLimit] = useState(String(source.memoryLimitMb));
  // 모범 답안 해설을 싣는지입니다.
  const [hasEditorial, setHasEditorial] = useState(source.editorial !== null);
  // 해설이 없던 문제에서 체크를 켰을 때 쓸 빈 틀을 준비합니다.
  const startEditorial = source.editorial ?? blankEditorial(source.referenceSolution);
  const [approach, setApproach] = useState(toMarkdownSource(startEditorial.approach));
  const [keyIdea, setKeyIdea] = useState(toMarkdownSource(startEditorial.keyIdea));
  const [timeComplexity, setTimeComplexity] = useState(startEditorial.timeComplexity);
  const [spaceComplexity, setSpaceComplexity] = useState(startEditorial.spaceComplexity);
  const [complexityNote, setComplexityNote] = useState(startEditorial.complexityNote);
  // 흔한 실수 목록은 한 줄에 하나씩 적는 글자로 편집합니다.
  const [pitfalls, setPitfalls] = useState(startEditorial.pitfalls.join("\n"));
  const [modelAnswer, setModelAnswer] = useState(
    // 모범 답안 가운데 JavaScript 것을 찾습니다. 없으면 빈 글자입니다.
    startEditorial.modelAnswers.find((a) => a.language === "javascript")?.code ?? "",
  );
  // 칸별 오류입니다(칸 이름 → 문구).
  const [errors, setErrors] = useState<Record<string, string>>({});
  // 폼 전체의 안내 문구와 색입니다.
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" | "info" } | null>(
    null,
  );
  // 저장이 진행 중인지(pending)와 그 일을 시작하는 함수입니다.
  const [pending, startTransition] = useTransition();
  // 오류 요약 영역의 요소입니다. 오류가 나면 여기로 초점을 옮깁니다.
  const summaryRef = useRef<HTMLDivElement>(null);

  // 입력칸의 값들을 서버에 보낼 모양으로 모읍니다. 테스트 JSON이 틀렸으면 local에 오류를 담습니다.
  const collect = () => {
    const ex = parseCases(examples);
    const hi = parseCases(hidden);
    const local: Record<string, string> = {};
    if (!ex.ok) local.examples = ex.message;
    if (!hi.ok) local.hiddenTests = hi.message;
    return {
      local,
      input: {
        // 새 문제는 id가 빈 글자라 undefined로 바꿉니다(서비스가 "새로 만들기"로 알아봅니다).
        id: source.id || undefined,
        slug,
        title,
        // 글자로 다루던 값을 숫자·배열로 되돌립니다.
        level: Number(level),
        tags: splitList(tags, ","),
        summary,
        // 본문은 마크다운으로 저장합니다(1.5.0부터).
        statement: markdown(statement),
        starterCode,
        // JSON이 틀렸으면 빈 배열을 넣어 둡니다. 어차피 local 오류 때문에 저장까지 가지 않습니다.
        examples: ex.ok ? ex.value : [],
        hiddenTests: hi.ok ? hi.value : [],
        // 화면용 key는 빼고 제목과 본문만 보냅니다. title은 이미 위에 같은 이름의 변수가 있어 stepTitle로 받습니다.
        steps: steps.map(({ title: stepTitle, body }) => ({
          title: stepTitle,
          body: markdown(body),
        })),
        referenceSolution: reference,
        timeLimitMs: Number(timeLimit),
        memoryLimitMb: Number(memoryLimit),
        // 체크를 껐으면 해설 없이(null) 저장합니다.
        editorial: hasEditorial
          ? {
              approach: markdown(approach),
              keyIdea: markdown(keyIdea),
              timeComplexity,
              spaceComplexity,
              complexityNote,
              pitfalls: splitList(pitfalls, "\n"),
              modelAnswers: [javascriptAnswer(modelAnswer)],
            }
          : null,
        published,
      },
    };
  };

  // 오류를 화면에 알리고 오류 요약으로 초점을 옮깁니다.
  const fail = (text: string, fieldErrors: Record<string, string>) => {
    setErrors(fieldErrors);
    setMessage({ text, tone: "danger" });
    // 다음 화면이 그려진 뒤에 초점을 줍니다. 바로 주면 아직 오류 목록이 그려지기 전입니다.
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  // 참고 풀이나 모범 답안을 브라우저 워커에서 돌려 모든 테스트를 통과하는지 봅니다.
  const verify = async (label: string, code: string) => {
    const { local, input } = collect();
    // 테스트 JSON부터 틀렸으면 실행하지 않고 알려 줍니다.
    if (Object.keys(local).length) return fail("테스트 JSON을 확인해 주세요.", local);
    setMessage({ text: `${label}을 실행하는 중…`, tone: "info" });
    // 예시와 숨은 테스트를 모두 실행합니다. 서버가 아니라 이 브라우저의 격리된 워커에서 돕니다.
    const results = await runCases({
      code,
      cases: [...input.examples, ...input.hiddenTests],
      // 시간 제한 칸이 비었거나 숫자가 아니면 기본값을 씁니다.
      timeoutMs: Number(timeLimit) || DEFAULT_TIME_LIMIT_MS,
    });
    // 사례별 결과를 판정과 통과 수로 요약합니다.
    const s = summarize(results);
    setMessage({
      text: `${label} 검증: ${verdictLabel(s.verdict)}, ${s.total}개 가운데 ${s.passed}개 통과${s.verdict === "accepted" ? "" : " — 기대값이나 풀이를 확인해 주세요"}.`,
      tone: s.verdict === "accepted" ? "ok" : "danger",
    });
  };

  // 저장 버튼을 누르면 실행됩니다.
  const save = () =>
    startTransition(async () => {
      const { local, input } = collect();
      // 테스트 JSON이 틀렸으면 서버에 보내지 않습니다.
      if (Object.keys(local).length) return fail("테스트 JSON을 확인해 주세요.", local);
      // 서버 액션으로 저장합니다. 값 검증과 권한 확인은 서버가 다시 합니다.
      const result = await saveProblemAction(input);
      // 서버가 돌려준 칸별 오류를 화면에 보여 줍니다.
      if (!result.ok) return fail(result.message, result.fieldErrors);
      setErrors({});
      setMessage({
        text: `저장했습니다. ${result.data.published ? "유저 웹에 공개됩니다." : "작성 중(비공개)입니다."}`,
        tone: "ok",
      });
      // 새 문제였으면 방금 만든 문제의 편집 화면으로 옮기고, 고치기였으면 서버 데이터를 다시 읽습니다.
      if (!source.id) router.push(`/problems/${result.data.id}?created=1`);
      else router.refresh();
    });

  // 단계의 순서를 바꿉니다(delta가 -1이면 위로, 1이면 아래로).
  const moveStep = (index: number, delta: number) =>
    setSteps((prev) => {
      // state의 배열을 직접 고치지 않고 복사본을 만들어 고칩니다. React는 "새 배열인지"로 바뀐 것을 압니다.
      const next = [...prev];
      // splice로 그 자리의 단계를 빼내고, 옮길 자리에 다시 넣습니다.
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + delta, 0, item);
      return next;
    });

  // 오류를 [칸 이름, 문구] 쌍의 배열로 바꿔 아래 요약에서 돌며 그립니다.
  const errorEntries = Object.entries(errors);

  return (
    <form
      className={styles.form}
      // noValidate는 브라우저의 기본 말풍선 검증을 끕니다. 서버가 돌려주는 한국어 문구를 같은 모양으로 보여 줍니다.
      noValidate
      // Enter나 저장 버튼으로 폼이 제출되면, 페이지가 새로 고쳐지는 기본 동작을 막고 save를 부릅니다.
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {/* 오류 요약 영역입니다. tabIndex={-1}은 "Tab으로는 가지 않지만 코드로는 초점을 줄 수 있게" 합니다. */}
      <div ref={summaryRef} tabIndex={-1} className={styles.summary}>
        <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
        {/* 오류가 있을 때만 목록을 그립니다. 링크를 누르면 그 입력칸으로 갑니다. */}
        {errorEntries.length ? (
          <ul className={styles.errorList}>
            {errorEntries.map(([key, text]) => (
              <li key={key}>
                {/* 오류 이름이 steps.0.title처럼 점으로 이어져 있으면 맨 앞(steps)만 써서 그 영역으로 보냅니다. */}
                <a href={`#field-${key.split(".")[0]}`}>{text}</a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <Panel title="기본 정보" id="basic">
        <div className={styles.grid}>
          {/* 입력칸마다 value와 onChange를 이어 둡니다(제어 컴포넌트). error를 주면 칸 아래에 문구가 나오고 aria-invalid가 붙습니다. */}
          <TextField
            id="field-title"
            label="제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
            // required는 화면 읽기 프로그램에 "필수"라고 알리고, requiredMark는 눈에 보이는 표시를 붙입니다.
            required
            requiredMark
          />
          <TextField
            id="field-slug"
            label="주소 이름(slug)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            error={errors.slug}
            hint="영문 소문자·숫자·하이픈. /problems/주소이름"
            required
            requiredMark
          />
          {/* 난이도 1~5를 선택지로 바꿉니다. 선택 상자의 값은 글자라 String()으로 바꿉니다. */}
          <SelectField
            id="field-level"
            label="난이도"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            options={LEVELS.map((l) => ({ value: String(l), label: `Lv.${l} ${levelLabel[l]}` }))}
          />
          <TextField
            id="field-tags"
            label="태그"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            error={errors.tags}
            hint="쉼표로 나눕니다(6개까지)."
          />
        </div>
        <TextField
          id="field-summary"
          label="한 줄 소개"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          error={errors.summary}
          required
          requiredMark
        />
        {/* 체크박스는 <label>로 감싸 글자를 눌러도 체크되게 합니다. */}
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />
          유저 웹에 공개
        </label>
      </Panel>

      <Panel title="문제 설명" id="statement">
        {/* 오류 요약의 링크(#field-statement)가 올 자리입니다. */}
        <div id="field-statement">
          <MarkdownField
            label="설명"
            value={statement}
            onChange={setStatement}
            // 오류 이름이 "statement.source"로 올 수도, "statement"로 올 수도 있어 둘 다 찾습니다.
            error={errors["statement.source"] ?? errors.statement}
            hint="입력·출력·제한을 ### 소제목으로 나눠 적습니다."
            // 유저 웹에서 이 본문의 ##는 한 단계 낮춰(h3) 그려집니다. 미리보기도 같게 맞춥니다.
            headingOffset={1}
            rows={14}
          />
        </div>
        {/* 학습자가 처음 보게 될 코드입니다. */}
        <CodeEditor label="시작 코드" value={starterCode} onChange={setStarterCode} minRows={6} />
      </Panel>

      <Panel title="테스트" id="tests">
        <div className={styles.grid}>
          <TextField
            id="field-timeLimitMs"
            label="시간 제한(밀리초, 사례마다)"
            // type="number"와 inputMode="numeric"은 모바일에서 숫자 자판을 띄웁니다.
            type="number"
            inputMode="numeric"
            min={500}
            max={10000}
            step={100}
            value={timeLimit}
            onChange={(e) => setTimeLimit(e.target.value)}
            error={errors.timeLimitMs}
            // 지금 값을 "2초"처럼 읽기 쉽게 보여 줍니다.
            hint={`500~10,000. 지금 ${formatTimeLimit(Number(timeLimit) || DEFAULT_TIME_LIMIT_MS)}. 채점 워커가 이 시간이 지나면 사례를 멈춥니다.`}
          />
          <TextField
            id="field-memoryLimitMb"
            label="메모리 제한(MB, 안내용)"
            type="number"
            inputMode="numeric"
            min={16}
            max={1024}
            value={memoryLimit}
            onChange={(e) => setMemoryLimit(e.target.value)}
            error={errors.memoryLimitMb}
            hint="16~1,024. 브라우저 워커는 메모리를 잴 수 없어 문제 화면에 안내만 합니다."
          />
        </div>
        {/* JSON은 맞춤법 검사가 방해되므로 끕니다. */}
        <TextAreaField
          id="field-examples"
          label="예시 테스트(공개, JSON)"
          value={examples}
          onChange={(e) => setExamples(e.target.value)}
          error={errors.examples}
          className={styles.json}
          spellCheck={false}
        />
        <TextAreaField
          id="field-hiddenTests"
          label="숨은 테스트(제출 때만 내려감, JSON)"
          value={hidden}
          onChange={(e) => setHidden(e.target.value)}
          error={errors.hiddenTests}
          className={styles.json}
          spellCheck={false}
        />
        {/* 참고 풀이는 운영자만 봅니다. 테스트의 기대값이 맞는지 확인하는 데 씁니다. */}
        <CodeEditor
          label="참고 풀이(학습자에게 보이지 않음)"
          value={reference}
          onChange={setReference}
          minRows={8}
        />
        <div>
          {/* 누르면 참고 풀이를 워커에서 실행해 결과를 위쪽 안내에 보여 줍니다. */}
          <Button onClick={() => verify("참고 풀이", reference)}>참고 풀이로 테스트 검증</Button>
        </div>
      </Panel>

      <Panel title="단계별 해설" id="steps">
        {/* 순서가 뜻이 있으므로 <ol>을 씁니다. */}
        <ol className={styles.steps} id="field-steps">
          {steps.map((step, index) => (
            // key에는 순서(index)가 아니라 단계마다 붙여 둔 이름표를 씁니다. 순서를 바꿔도 입력 중인 내용이 다른 칸으로 옮겨 가지 않습니다.
            <li key={step.key} className={styles.step}>
              <TextField
                label={`${index + 1}단계 제목`}
                value={step.title}
                // 이 단계의 제목만 바꾼 새 배열을 만듭니다. 나머지 단계는 그대로 둡니다.
                onChange={(e) =>
                  setSteps((prev) =>
                    prev.map((s) => (s.key === step.key ? { ...s, title: e.target.value } : s)),
                  )
                }
                error={errors[`steps.${index}.title`]}
              />
              <MarkdownField
                label={`${index + 1}단계 본문`}
                value={step.body}
                // 이 단계의 본문만 바꿉니다.
                onChange={(body) =>
                  setSteps((prev) => prev.map((s) => (s.key === step.key ? { ...s, body } : s)))
                }
                error={errors[`steps.${index}.body.source`] ?? errors[`steps.${index}.body`]}
                // 단계 본문의 ##는 두 단계 낮춰 그려집니다.
                headingOffset={2}
              />
              <div className={styles.stepActions}>
                {/* 맨 위 단계는 "위로", 맨 아래 단계는 "아래로"를 누를 수 없게 막습니다. */}
                <Button
                  size="small"
                  variant="quiet"
                  disabled={index === 0}
                  onClick={() => moveStep(index, -1)}
                >
                  위로
                </Button>
                <Button
                  size="small"
                  variant="quiet"
                  disabled={index === steps.length - 1}
                  onClick={() => moveStep(index, 1)}
                >
                  아래로
                </Button>
                <Button
                  size="small"
                  variant="danger"
                  // 단계는 하나 이상 있어야 해서 마지막 하나는 지울 수 없습니다.
                  disabled={steps.length === 1}
                  onClick={() => setSteps((prev) => prev.filter((s) => s.key !== step.key))}
                >
                  {/* 버튼 이름에 몇 단계인지 넣어, 화면 읽기 프로그램 사용자가 어느 단계를 지우는지 알 수 있게 합니다. */}
                  {index + 1}단계 지우기
                </Button>
              </div>
            </li>
          ))}
        </ol>
        <Button
          // 맨 끝에 빈 단계를 더합니다. 단계는 10개까지입니다.
          onClick={() =>
            setSteps((prev) => [
              ...prev,
              { key: newKey(), title: `${prev.length + 1}단계`, body: "" },
            ])
          }
          disabled={steps.length >= 10}
        >
          단계 더하기
        </Button>
      </Panel>

      <Panel title="모범 답안 해설" id="editorial">
        {/* 체크하면 아래에 해설 입력칸이 나타납니다. */}
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={hasEditorial}
            onChange={(e) => setHasEditorial(e.target.checked)}
          />
          모범 답안 해설을 싣습니다(학습자가 정답을 맞혔거나 확인한 뒤에만 펼침)
        </label>
        {/* 해설을 싣기로 했을 때만 입력칸을 그립니다. 체크를 꺼도 적어 둔 내용(state)은 남아 있어 다시 켜면 그대로 보입니다. */}
        {hasEditorial ? (
          <div id="field-editorial" className={styles.editorial}>
            <MarkdownField
              label="접근 방법"
              value={approach}
              onChange={setApproach}
              error={errors["editorial.approach.source"] ?? errors["editorial.approach"]}
              // 해설 본문의 ##는 세 단계 낮춰 그려집니다.
              headingOffset={3}
            />
            <MarkdownField
              label="핵심 아이디어"
              value={keyIdea}
              onChange={setKeyIdea}
              error={errors["editorial.keyIdea.source"] ?? errors["editorial.keyIdea"]}
              headingOffset={3}
            />
            <div className={styles.grid}>
              <TextField
                label="시간 복잡도"
                value={timeComplexity}
                onChange={(e) => setTimeComplexity(e.target.value)}
                error={errors["editorial.timeComplexity"]}
                hint="예: O(n log n)"
              />
              <TextField
                label="공간 복잡도"
                value={spaceComplexity}
                onChange={(e) => setSpaceComplexity(e.target.value)}
                error={errors["editorial.spaceComplexity"]}
                hint="예: O(n)"
              />
            </div>
            <TextAreaField
              label="복잡도 설명"
              value={complexityNote}
              onChange={(e) => setComplexityNote(e.target.value)}
              error={errors["editorial.complexityNote"]}
              hint="왜 그 복잡도인지 한두 문장(400자까지)."
            />
            <TextAreaField
              label="흔한 실수"
              value={pitfalls}
              onChange={(e) => setPitfalls(e.target.value)}
              error={errors["editorial.pitfalls"]}
              hint="한 줄에 하나씩, 8개까지."
            />
            {/* 학습자에게 보이는 모범 답안입니다. 참고 풀이와 따로 둡니다. */}
            <CodeEditor
              label="모범 답안 (JavaScript, 학습자에게 보임)"
              value={modelAnswer}
              onChange={setModelAnswer}
              minRows={8}
              error={errors["editorial.modelAnswers.0.code"] ?? errors["editorial.modelAnswers"]}
            />
            <div>
              {/* 모범 답안도 같은 테스트로 확인할 수 있습니다. */}
              <Button onClick={() => verify("모범 답안", modelAnswer)}>
                모범 답안으로 테스트 검증
              </Button>
            </div>
          </div>
        ) : null}
      </Panel>

      <div className={styles.actions}>
        {/* 저장하는 동안에는 버튼을 막고 글자로도 알립니다. */}
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "저장하는 중" : "저장"}
        </Button>
      </div>
    </form>
  );
}
