// 이 파일은 "시드 문제를 짧게 적는 틀"입니다.
// 문제 100개를 DB에 들어가는 모양(SeedProblem) 그대로 적으면 한 문제에 100줄이 넘고,
// "입력·출력 제목", "해설 5단계 제목" 같은 똑같은 글자를 100번 되풀이하게 됩니다.
// 그래서 문제마다 달라지는 내용만 적는 짧은 모양(ProblemDraft)을 만들고,
// buildProblems()가 그것을 DB에 넣는 완전한 모양으로 펼칩니다.

// `import type`은 타입만 가져온다는 뜻입니다. 빌드하면 이 줄은 통째로 사라져 번들에 남지 않습니다.
import type { Editorial, Level, MarkdownDoc, Step, TestCase } from "@unravel/domain";
// markdown()은 문자열을 { type: "markdown", source } 모양으로 감싸는 함수입니다(값이라 그냥 import).
import { markdown } from "@unravel/domain";

/** 시드 문제 하나. 백오피스 입력 규칙(problemInputSchema)과 같은 모양에 공개 날짜만 더했습니다. */
export type SeedProblem = {
  // 주소에 쓰는 이름입니다. /problems/<slug>
  slug: string;
  // 화면에 보이는 문제 제목입니다.
  title: string;
  // 난이도 1(입문) ~ 5(최상급)입니다.
  level: Level;
  /** 문제의 생성·수정 시각(ISO, UTC). 시드할 때마다 같아야 피드·사이트맵이 흔들리지 않습니다. */
  publishedAt: string;
  /** 사례 하나의 시간 제한(밀리초). */
  timeLimitMs: number;
  /** 안내용 메모리 제한(MB). 브라우저 워커는 메모리를 잴 수 없어 화면에 보여 주기만 합니다. */
  memoryLimitMb: number;
  // 목록에서 거르는 데 쓰는 갈래 이름입니다(예: "스택", "그래프").
  tags: string[];
  // 목록에 보이는 한 줄 소개입니다.
  summary: string;
  // 문제 본문(마크다운)입니다.
  statement: MarkdownDoc;
  // 편집기에 처음 채워 두는 코드입니다.
  starterCode: string;
  // 누구나 볼 수 있는 예시 테스트입니다.
  examples: TestCase[];
  // 제출할 때만 쓰는 숨은 테스트입니다.
  hiddenTests: TestCase[];
  // 단계별 해설입니다. 한 단계씩 펼쳐 읽습니다.
  steps: Step[];
  // 기준 풀이입니다. 테스트가 이 코드로 기대값을 다시 확인합니다.
  referenceSolution: string;
  // 모범 답안 해설입니다. 작성 중 문제는 아직 없을 수 있어 null을 허용합니다.
  editorial: Editorial | null;
};

/** 테스트 사례 하나를 짧게 적는 도우미입니다. c([인자들], 기대값) */
export const c = (args: TestCase["args"], expected: TestCase["expected"]): TestCase => ({
  // 속성 이름과 변수 이름이 같으면 `args: args`를 `args`로 줄여 쓸 수 있습니다.
  args,
  expected,
});

/** 문제마다 달라지는 내용만 적는 짧은 모양입니다. */
export type ProblemDraft = {
  slug: string;
  title: string;
  tags: string[];
  summary: string;
  /** 문제 상황을 설명하는 본문(마크다운). 문단 사이는 빈 줄로 띄웁니다. */
  story: string;
  /** 입력 설명. 한 줄에 인자 하나씩 "`이름`: 설명" 모양으로 적습니다. */
  inputs: string[];
  /** 출력 설명 */
  output: string;
  /** 본문 끝에 덧붙이는 마크다운(표·수식 등). 없으면 비워 둡니다. */
  extra?: string;
  /** solution 함수의 매개변수 목록. 예: "lengths, k" */
  params: string;
  /** 시작 코드가 돌려주는 값(코드 그대로). 예: "0", "[]", '""' */
  fallback: string;
  examples: TestCase[];
  hidden: TestCase[];
  /** 해설 1단계: 문제를 내 말로 다시 읽기 */
  reread: string;
  /** 해설 2단계: 작은 예를 손으로 따라가기 */
  trace: string;
  /** 해설 3단계: 풀이 방법을 고르는 까닭 */
  plan: string;
  /** 해설 5단계: 놓치기 쉬운 경우 */
  edges: string[];
  /** 주석을 단 모범 답안. 해설 4단계와 모범 답안 해설에 함께 실립니다. */
  answer: string;
  /** 기준 풀이. 되도록 모범 답안과 다른 방법으로 적어 서로를 검산합니다. */
  reference: string;
  /** 모범 답안 해설: 접근 방법 */
  approach: string;
  /** 모범 답안 해설: 핵심 아이디어 */
  keyIdea: string;
  /** 시간 복잡도. "O("로 시작합니다. */
  time: string;
  /** 공간 복잡도. "O("로 시작합니다. */
  space: string;
  /** 복잡도가 그렇게 나오는 까닭 한두 문장 */
  note: string;
  /** 흔한 실수 2개 이상 */
  pitfalls: string[];
  /** 시간 제한(밀리초). 적지 않으면 2초입니다. */
  timeLimitMs?: number;
};

/** 시작 코드를 만듭니다. 일부러 틀린 값을 돌려줘서 "시작 코드는 정답이 아니다" 검사를 통과합니다. */
const starter = (params: string, value: string) =>
  `function solution(${params}) {\n  // 여기에 풀이를 작성하세요.\n  return ${value};\n}\n`;

/** 코드 문자열을 마크다운 코드 블록(```js … ```)으로 감쌉니다. */
const fence = (code: string) => `\`\`\`js\n${code.trim()}\n\`\`\``;

/** 문자열 배열을 마크다운 글머리 목록으로 바꿉니다. */
const bullets = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

/**
 * 공개 시각을 정합니다. 난이도(level)와 그 난이도 안의 순번(index)으로 날짜를 만들기 때문에
 * 언제 시드해도 같은 값이 나옵니다. 하루에 네 문제씩(0·6·12·18시) 2026년 11월에 고르게 흩어 놓습니다.
 * 순번 × 5 + (난이도 − 1)로 줄을 세우면 난이도가 날짜순으로 섞여, 피드에 입문 문제만 몰려 나오지 않습니다.
 */
export function publishedAt(level: Level, index: number): string {
  // 전체에서 몇 번째 문제인지(0부터)
  const order = index * 5 + (level - 1);
  // 4문제마다 하루가 넘어갑니다. 1일부터 시작하므로 +1
  const day = Math.floor(order / 4) + 1;
  // 하루 안에서는 6시간 간격으로 나눕니다.
  const hour = (order % 4) * 6;
  // padStart(2, "0")는 "3"을 "03"처럼 두 자리로 맞춥니다.
  const dd = String(day).padStart(2, "0");
  const hh = String(hour).padStart(2, "0");
  return `2026-11-${dd}T${hh}:00:00.000Z`;
}

/** 짧은 모양(ProblemDraft) 하나를 완전한 시드 문제(SeedProblem)로 펼칩니다. */
function buildProblem(level: Level, index: number, draft: ProblemDraft): SeedProblem {
  // 본문: 상황 설명 → 입력 → 출력 → (있으면) 덧붙임 순서로 이어 붙입니다.
  const statement = [
    draft.story.trim(),
    "### 입력",
    bullets(draft.inputs),
    "### 출력",
    draft.output.trim(),
    // extra가 없으면 빈 문자열이 되고, 아래 filter가 걸러 냅니다.
    draft.extra?.trim() ?? "",
  ]
    .filter((part) => part !== "")
    // 마크다운에서 문단·제목 사이는 빈 줄 하나로 띄웁니다.
    .join("\n\n");

  // 복잡도 문장. $…$ 안은 KaTeX 수식으로 그려집니다.
  const complexity = `시간은 $${toMath(draft.time)}$, 추가 공간은 $${toMath(draft.space)}$입니다. ${draft.note}`;

  // 해설은 모든 문제가 같은 다섯 단계를 갖습니다. 제목이 같아야 학습자가 어디를 읽는지 익숙해집니다.
  const steps: Step[] = [
    { title: "문제 다시 읽기", body: markdown(draft.reread.trim()) },
    { title: "작은 예로 따라가기", body: markdown(draft.trace.trim()) },
    { title: "풀이 방법 고르기", body: markdown(draft.plan.trim()) },
    { title: "코드와 복잡도", body: markdown(`${fence(draft.answer)}\n\n${complexity}`) },
    { title: "놓치기 쉬운 경우", body: markdown(bullets(draft.edges)) },
  ];

  return {
    slug: draft.slug,
    title: draft.title,
    level,
    publishedAt: publishedAt(level, index),
    // `??`는 왼쪽이 null·undefined일 때만 오른쪽 값을 씁니다. 0이나 ""는 그대로 둡니다.
    timeLimitMs: draft.timeLimitMs ?? 2000,
    memoryLimitMb: 256,
    tags: draft.tags,
    summary: draft.summary,
    statement: markdown(statement),
    starterCode: starter(draft.params, draft.fallback),
    examples: draft.examples,
    hiddenTests: draft.hidden,
    steps,
    // 코드 끝에 줄바꿈 하나를 두면 편집기에서 마지막 줄 뒤에 커서를 놓기 편합니다.
    referenceSolution: `${draft.reference.trim()}\n`,
    editorial: {
      approach: markdown(draft.approach.trim()),
      keyIdea: markdown(draft.keyIdea.trim()),
      timeComplexity: draft.time,
      spaceComplexity: draft.space,
      complexityNote: draft.note,
      pitfalls: draft.pitfalls,
      modelAnswers: [{ language: "javascript", code: `${draft.answer.trim()}\n` }],
    },
  };
}

/** "O(n log n)", "O(n × m)"을 KaTeX가 예쁘게 그리는 수식으로 바꿉니다. */
function toMath(complexity: string): string {
  return (
    complexity
      // × 기호는 KaTeX에서 \times로 적습니다.
      .replaceAll("×", "\\times ")
      // log는 \log로 적어야 기울어지지 않은 글자로 나옵니다.
      .replaceAll("log", "\\log")
      // √n은 \sqrt{n}으로 적습니다.
      .replace(/√(\w+)/g, "\\sqrt{$1}")
  );
}

/** 한 난이도의 문제 묶음을 만듭니다. 배열에 적힌 순서가 곧 공개 순서입니다. */
export function buildProblems(level: Level, drafts: ProblemDraft[]): SeedProblem[] {
  // map의 두 번째 인자(index)가 그 난이도 안에서의 순번입니다.
  return drafts.map((draft, index) => buildProblem(level, index, draft));
}
