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
import { saveProblemAction } from "../api/problem-actions";
import styles from "./editor.module.scss";
import { MarkdownField } from "./markdown-field";

/** 단계 본문은 마크다운 원문으로 편집한다(옛 Tiptap JSON은 불러올 때 마크다운으로 바꿈). */
type StepDraft = { key: string; title: string; body: string };

const casesSchema = z.array(testCaseSchema);

function parseCases(
  text: string,
): { ok: true; value: TestCase[] } | { ok: false; message: string } {
  try {
    const parsed = casesSchema.safeParse(JSON.parse(text));
    return parsed.success
      ? { ok: true, value: parsed.data }
      : { ok: false, message: '[{ "args": [...], "expected": ... }] 모양이어야 합니다.' };
  } catch {
    return { ok: false, message: "JSON 문법이 올바르지 않습니다." };
  }
}

const pretty = (cases: TestCase[]) =>
  `[\n${cases.map((c) => `  ${JSON.stringify(c)}`).join(",\n")}\n]`;

let nextKey = 0;
const newKey = () => `step-${++nextKey}`;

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

const javascriptAnswer = (code: string): ModelAnswer => ({ language: "javascript", code });

/** 해설을 새로 쓸 때의 빈 틀 */
const blankEditorial = (reference: string): Editorial => ({
  approach: markdown(""),
  keyIdea: markdown(""),
  timeComplexity: "O(n)",
  spaceComplexity: "O(1)",
  complexityNote: "",
  pitfalls: [],
  modelAnswers: [javascriptAnswer(reference)],
});

/** 문제·해설 편집기. 저장 전에 참고 풀이를 브라우저 워커에서 돌려 테스트가 맞는지 확인할 수 있다. */
export function ProblemEditor({ initial }: { initial?: ProblemFull }) {
  const source = initial ?? blank;
  const router = useRouter();
  const [title, setTitle] = useState(source.title);
  const [slug, setSlug] = useState(source.slug);
  const [level, setLevel] = useState(String(source.level));
  const [tags, setTags] = useState(source.tags.join(", "));
  const [summary, setSummary] = useState(source.summary);
  const [published, setPublished] = useState(source.published);
  const [statement, setStatement] = useState(toMarkdownSource(source.statement));
  const [starterCode, setStarterCode] = useState(source.starterCode);
  const [examples, setExamples] = useState(pretty(source.examples));
  const [hidden, setHidden] = useState(pretty(source.hiddenTests));
  const [steps, setSteps] = useState<StepDraft[]>(
    source.steps.map((s) => ({ key: newKey(), title: s.title, body: toMarkdownSource(s.body) })),
  );
  const [reference, setReference] = useState(source.referenceSolution);
  const [timeLimit, setTimeLimit] = useState(String(source.timeLimitMs));
  const [memoryLimit, setMemoryLimit] = useState(String(source.memoryLimitMb));
  const [hasEditorial, setHasEditorial] = useState(source.editorial !== null);
  const startEditorial = source.editorial ?? blankEditorial(source.referenceSolution);
  const [approach, setApproach] = useState(toMarkdownSource(startEditorial.approach));
  const [keyIdea, setKeyIdea] = useState(toMarkdownSource(startEditorial.keyIdea));
  const [timeComplexity, setTimeComplexity] = useState(startEditorial.timeComplexity);
  const [spaceComplexity, setSpaceComplexity] = useState(startEditorial.spaceComplexity);
  const [complexityNote, setComplexityNote] = useState(startEditorial.complexityNote);
  const [pitfalls, setPitfalls] = useState(startEditorial.pitfalls.join("\n"));
  const [modelAnswer, setModelAnswer] = useState(
    startEditorial.modelAnswers.find((a) => a.language === "javascript")?.code ?? "",
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" | "info" } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const collect = () => {
    const ex = parseCases(examples);
    const hi = parseCases(hidden);
    const local: Record<string, string> = {};
    if (!ex.ok) local.examples = ex.message;
    if (!hi.ok) local.hiddenTests = hi.message;
    return {
      local,
      input: {
        id: source.id || undefined,
        slug,
        title,
        level: Number(level),
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        summary,
        // 1.5.0부터 본문은 마크다운으로 저장한다.
        statement: markdown(statement),
        starterCode,
        examples: ex.ok ? ex.value : [],
        hiddenTests: hi.ok ? hi.value : [],
        steps: steps.map(({ title: stepTitle, body }) => ({
          title: stepTitle,
          body: markdown(body),
        })),
        referenceSolution: reference,
        timeLimitMs: Number(timeLimit),
        memoryLimitMb: Number(memoryLimit),
        editorial: hasEditorial
          ? {
              approach: markdown(approach),
              keyIdea: markdown(keyIdea),
              timeComplexity,
              spaceComplexity,
              complexityNote,
              pitfalls: pitfalls
                .split("\n")
                .map((line) => line.trim())
                .filter(Boolean),
              modelAnswers: [javascriptAnswer(modelAnswer)],
            }
          : null,
        published,
      },
    };
  };

  const fail = (text: string, fieldErrors: Record<string, string>) => {
    setErrors(fieldErrors);
    setMessage({ text, tone: "danger" });
    requestAnimationFrame(() => summaryRef.current?.focus());
  };

  /** 참고 풀이나 모범 답안을 브라우저 워커에서 돌려 모든 테스트를 통과하는지 본다. */
  const verify = async (label: string, code: string) => {
    const { local, input } = collect();
    if (Object.keys(local).length) return fail("테스트 JSON을 확인해 주세요.", local);
    setMessage({ text: `${label}을 실행하는 중…`, tone: "info" });
    const results = await runCases({
      code,
      cases: [...input.examples, ...input.hiddenTests],
      timeoutMs: Number(timeLimit) || DEFAULT_TIME_LIMIT_MS,
    });
    const s = summarize(results);
    setMessage({
      text: `${label} 검증: ${verdictLabel(s.verdict)}, ${s.total}개 가운데 ${s.passed}개 통과${s.verdict === "accepted" ? "" : " — 기대값이나 풀이를 확인해 주세요"}.`,
      tone: s.verdict === "accepted" ? "ok" : "danger",
    });
  };

  const save = () =>
    startTransition(async () => {
      const { local, input } = collect();
      if (Object.keys(local).length) return fail("테스트 JSON을 확인해 주세요.", local);
      const result = await saveProblemAction(input);
      if (!result.ok) return fail(result.message, result.fieldErrors);
      setErrors({});
      setMessage({
        text: `저장했습니다. ${result.data.published ? "유저 웹에 공개됩니다." : "작성 중(비공개)입니다."}`,
        tone: "ok",
      });
      if (!source.id) router.push(`/problems/${result.data.id}?created=1`);
      else router.refresh();
    });

  const moveStep = (index: number, delta: number) =>
    setSteps((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      if (item) next.splice(index + delta, 0, item);
      return next;
    });

  const errorEntries = Object.entries(errors);

  return (
    <form
      className={styles.form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div ref={summaryRef} tabIndex={-1} className={styles.summary}>
        <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
        {errorEntries.length ? (
          <ul className={styles.errorList}>
            {errorEntries.map(([key, text]) => (
              <li key={key}>
                <a href={`#field-${key.split(".")[0]}`}>{text}</a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <Panel title="기본 정보" id="basic">
        <div className={styles.grid}>
          <TextField
            id="field-title"
            label="제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            error={errors.title}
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
        <div id="field-statement">
          <MarkdownField
            label="설명"
            value={statement}
            onChange={setStatement}
            error={errors["statement.source"] ?? errors.statement}
            hint="입력·출력·제한을 ### 소제목으로 나눠 적습니다."
            headingOffset={1}
            rows={14}
          />
        </div>
        <CodeEditor label="시작 코드" value={starterCode} onChange={setStarterCode} minRows={6} />
      </Panel>

      <Panel title="테스트" id="tests">
        <div className={styles.grid}>
          <TextField
            id="field-timeLimitMs"
            label="시간 제한(밀리초, 사례마다)"
            type="number"
            inputMode="numeric"
            min={500}
            max={10000}
            step={100}
            value={timeLimit}
            onChange={(e) => setTimeLimit(e.target.value)}
            error={errors.timeLimitMs}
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
        <CodeEditor
          label="참고 풀이(학습자에게 보이지 않음)"
          value={reference}
          onChange={setReference}
          minRows={8}
        />
        <div>
          <Button onClick={() => verify("참고 풀이", reference)}>참고 풀이로 테스트 검증</Button>
        </div>
      </Panel>

      <Panel title="단계별 해설" id="steps">
        <ol className={styles.steps} id="field-steps">
          {steps.map((step, index) => (
            <li key={step.key} className={styles.step}>
              <TextField
                label={`${index + 1}단계 제목`}
                value={step.title}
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
                onChange={(body) =>
                  setSteps((prev) => prev.map((s) => (s.key === step.key ? { ...s, body } : s)))
                }
                error={errors[`steps.${index}.body.source`] ?? errors[`steps.${index}.body`]}
                headingOffset={2}
              />
              <div className={styles.stepActions}>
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
                  disabled={steps.length === 1}
                  onClick={() => setSteps((prev) => prev.filter((s) => s.key !== step.key))}
                >
                  {index + 1}단계 지우기
                </Button>
              </div>
            </li>
          ))}
        </ol>
        <Button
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
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={hasEditorial}
            onChange={(e) => setHasEditorial(e.target.checked)}
          />
          모범 답안 해설을 싣습니다(학습자가 정답을 맞혔거나 확인한 뒤에만 펼침)
        </label>
        {hasEditorial ? (
          <div id="field-editorial" className={styles.editorial}>
            <MarkdownField
              label="접근 방법"
              value={approach}
              onChange={setApproach}
              error={errors["editorial.approach.source"] ?? errors["editorial.approach"]}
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
            <CodeEditor
              label="모범 답안 (JavaScript, 학습자에게 보임)"
              value={modelAnswer}
              onChange={setModelAnswer}
              minRows={8}
              error={errors["editorial.modelAnswers.0.code"] ?? errors["editorial.modelAnswers"]}
            />
            <div>
              <Button onClick={() => verify("모범 답안", modelAnswer)}>
                모범 답안으로 테스트 검증
              </Button>
            </div>
          </div>
        ) : null}
      </Panel>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "저장하는 중" : "저장"}
        </Button>
      </div>
    </form>
  );
}
