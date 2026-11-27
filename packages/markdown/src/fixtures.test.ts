import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderMarkdownTree } from "./index";

// Storybook은 브라우저에서 돌아 서버 전용 파이프라인을 부를 수 없다. 그래서 같은 파이프라인 결과(hast)를
// packages/ui/src/stories/markdown.generated.json에 저장해 두고 스토리가 그대로 그린다.
// 원문이나 파이프라인을 바꾸면 UPDATE_FIXTURES=1 yarn workspace @unravel/markdown test로 다시 만든다.

const STORY_SOURCES = {
  statement: [
    "실 한 가닥을 문자열로 적었습니다. `o`는 엉킨 부분이고, 길이가 $n$이면 $O(n)$에 풀 수 있습니다.",
    "",
    "## 입력",
    "",
    "- `rope`: '-'와 'o'로 된 문자열 ($1 \\le n \\le 10^5$)",
    "",
    "## 입출력 예시",
    "",
    "| rope | 돌려줄 값 |",
    "| --- | --- |",
    '| `"-oo--o"` | 2 |',
    '| `"----"` | 0 |',
    "",
    "$$",
    "\\text{덩어리 수} = \\sum_{i=0}^{n-1} [\\,s_i = o \\land s_{i-1} \\ne o\\,]",
    "$$",
    "",
    "```javascript",
    "function solution(rope) {",
    "  // 덩어리가 시작하는 곳만 센다.",
    '  return rope.split("-").filter(Boolean).length;',
    "}",
    "```",
  ].join("\n"),
  step1: "세는 것은 **'o' 덩어리**의 개수입니다.",
  step2: "덩어리의 시작만 셉니다. 바로 앞 글자가 `o`가 아니면 시작입니다.",
  step3: "```javascript\nfunction solution(rope) {\n  return 0;\n}\n```\n\n시간은 $O(n)$입니다.",
  approach: "배열을 한 번 훑으며 조건에 맞는 값만 합계에 더합니다.",
  keyIdea: "'이상'은 경계를 포함합니다. 비교 연산자 하나(`>=`)가 답을 가릅니다.",
  answer:
    "```javascript\nfunction solution(lengths, k) {\n  let sum = 0;\n  for (const length of lengths) if (length >= k) sum += length;\n  return sum;\n}\n```",
} as const;

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** 모든 텍스트 노드 값을 이어 붙인다. */
function textOf(node: Json): string {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node === null || typeof node !== "object") return "";
  if (node.type === "text" && typeof node.value === "string") return node.value;
  return textOf(node.children ?? null);
}

/** pre 요소의 자식(Shiki 토큰)을 글자 하나로 바꾼다. */
function shape(node: Json): Json {
  if (Array.isArray(node)) return node.map(shape);
  if (node === null || typeof node !== "object") return node;
  if (node.tagName === "pre") return { tagName: "pre", text: textOf(node) };
  return Object.fromEntries(Object.entries(node).map(([key, value]) => [key, shape(value)]));
}

const target = fileURLToPath(
  new URL("../../ui/src/stories/markdown.generated.json", import.meta.url),
);

it("Storybook용 파이프라인 결과가 최신이다", async () => {
  const entries = await Promise.all(
    Object.entries(STORY_SOURCES).map(async ([key, source]) => [
      key,
      await renderMarkdownTree(source, {
        idPrefix: `story-${key.toLowerCase()}`,
        headingOffset: 1,
      }),
    ]),
  );
  const json = `${JSON.stringify(
    Object.fromEntries(entries),
    (name, value) => (name === "position" ? undefined : value),
    2,
  )}\n`;
  if (process.env.UPDATE_FIXTURES) writeFileSync(target, json);
  // Shiki JavaScript 정규식 엔진은 Node 버전(24·26, 같은 24의 패치 버전끼리도)의 정규식 기능에 따라
  // 토큰을 나누는 위치와 색이 조금 달라진다. 저장본은 .node-version(24)으로 만들고, 비교에서는
  // 코드 블록(pre) 안을 글자만 남겨 구조·글자를 본다.
  expect(shape(JSON.parse(readFileSync(target, "utf8")))).toEqual(shape(JSON.parse(json)));
});
