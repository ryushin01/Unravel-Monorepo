// 문제 설명·단계별 해설·모범 답안 해설의 본문 형식을 다룹니다.
// 1.5.0부터 백오피스는 마크다운({ type: "markdown", source })으로 저장합니다. 그 전에 Tiptap JSON(RichDoc)으로 저장된 것도 그대로 읽을 수 있게 두 형식을 함께 받습니다.
// 화면에 그릴 때는 옛 형식을 마크다운으로 바꿔 같은 파이프라인(@unravel/markdown)을 지나게 합니다. 그래서 DB를 고치지 않고도 옛 데이터가 같은 모양으로 보입니다.
import { match } from "ts-pattern";
import { z } from "zod";
import { type RichDoc, type RichMark, type RichNode, richDocSchema } from "./rich-text";

// 본문 길이의 한도입니다(2만 자).
export const MARKDOWN_LIMIT = 20_000;

// 마크다운 본문의 모양입니다. type이 "markdown"이라는 글자 그대로여야 합니다(z.literal).
export const markdownDocSchema = z.object({
  type: z.literal("markdown"),
  source: z
    .string()
    .max(MARKDOWN_LIMIT, `본문은 ${MARKDOWN_LIMIT.toLocaleString("en-US")}자까지입니다.`),
});

export type MarkdownDoc = z.infer<typeof markdownDocSchema>;

// 새 형식과 옛 형식 가운데 하나면 받습니다(z.union).
export const contentDocSchema = z.union([markdownDocSchema, richDocSchema]);

export type ContentDoc = MarkdownDoc | RichDoc;

// 마크다운 원문을 본문 모양으로 감싸는 도우미입니다.
export const markdown = (source: string): MarkdownDoc => ({ type: "markdown", source });

// 어느 형식이든 마크다운 원문으로 바꿉니다. 백오피스 편집기와 렌더링이 같은 원문을 씁니다.
export function toMarkdownSource(content: ContentDoc): string {
  return content.type === "markdown" ? content.source : richDocToMarkdown(content);
}

// 글자 그대로 보여야 하는 마크다운·수식 기호 앞에 백슬래시를 붙여 기호로 읽히지 않게 합니다.
function escapeText(text: string): string {
  return text.replace(/[\\`*_[\]<>$|~]/g, (char) => `\\${char}`);
}

// 줄 맨 앞에서 제목(#)·목록(-, +, 1.)·가로줄로 읽히는 글자를 막습니다.
function escapeLineStart(line: string): string {
  return line.replace(/^(\s*)([#+=-])/, "$1\\$2").replace(/^(\s*)(\d+)([.)])/, "$1$2\\$3");
}

// 인라인 코드로 감쌉니다. 글자 안에 백틱이 있으면 그보다 긴 백틱으로 감싸야 깨지지 않습니다.
function inlineCode(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/g)].map((m) => m[0].length));
  const fence = "`".repeat(longest + 1);
  // 백틱으로 시작하거나 끝나는 글자는 안쪽에 공백 한 칸을 둡니다(마크다운 규칙).
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

// 글자에 굵게·기울임·코드 표시를 입힙니다.
function withMarks(text: string, marks: RichMark[] | undefined): string {
  // 붙어 있는 표시의 종류를 Set에 모읍니다. 있는지 확인하기 쉽습니다.
  const types = new Set((marks ?? []).map((mark) => mark.type));
  // 코드 표시가 있으면 안쪽 글자는 이스케이프하지 않습니다(코드는 글자 그대로 보입니다).
  if (types.has("code")) {
    let out = inlineCode(text);
    if (types.has("italic")) out = `*${out}*`;
    if (types.has("bold")) out = `**${out}**`;
    return out;
  }
  // 일반 글자는 기호를 이스케이프합니다.
  let out = escapeText(text);
  // 앞뒤 공백은 강조 밖으로 뺍니다. CommonMark는 공백으로 시작하거나 끝나는 강조(** 굵게 **)를 인정하지 않기 때문입니다.
  const lead = out.match(/^\s*/)?.[0] ?? "";
  const trail = out.match(/\s*$/)?.[0] ?? "";
  const core = out.slice(lead.length, out.length - trail.length);
  // 공백뿐이면 그대로 돌려줍니다.
  if (!core) return out;
  out = core;
  if (types.has("italic")) out = `*${out}*`;
  if (types.has("bold")) out = `**${out}**`;
  return `${lead}${out}${trail}`;
}

// 한 줄 안에 들어가는 조각들을 이어 붙입니다.
function inline(nodes: RichNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => {
      if (node.type === "text") return withMarks(node.text, node.marks);
      // 줄바꿈(hardBreak)은 마크다운에서 "백슬래시 + 줄바꿈"입니다.
      if (node.type === "hardBreak") return "\\\n";
      return inline("content" in node ? node.content : undefined);
    })
    .join("");
}

// 둘째 줄부터 앞에 들여쓰기를 붙입니다. 목록 항목 안의 여러 줄을 맞출 때 씁니다.
function indent(text: string, by: string): string {
  return text
    .split("\n")
    .map((line, index) => (index === 0 || line === "" ? line : `${by}${line}`))
    .join("\n");
}

// 코드 블록을 감쌀 백틱 줄을 정합니다. 코드 안에 ```가 있으면 그보다 길게 잡습니다.
function codeFence(code: string): string {
  const longest = Math.max(0, ...[...code.matchAll(/`{3,}/g)].map((m) => m[0].length));
  return "`".repeat(Math.max(3, longest + 1));
}

// 블록 하나(문단·제목·목록·인용·코드)를 마크다운으로 바꿉니다.
function block(node: RichNode): string {
  // 노드 종류가 늘면 exhaustive()가 "아직 바꾸지 않은 종류"를 타입 오류로 알려 줍니다.
  return match(node)
    .with({ type: "paragraph" }, (n) =>
      inline(n.content)
        .split("\n")
        .map((line) => escapeLineStart(line))
        .join("\n"),
    )
    .with({ type: "heading" }, (n) => `${"#".repeat(n.attrs.level)} ${inline(n.content)}`)
    .with({ type: "bulletList" }, (n) =>
      n.content.map((item) => `- ${indent(blocks(item), "  ")}`).join("\n"),
    )
    .with({ type: "orderedList" }, (n) => {
      const start = n.attrs?.start ?? 1;
      return n.content
        .map((item, index) => {
          const marker = `${start + index}. `;
          return `${marker}${indent(blocks(item), " ".repeat(marker.length))}`;
        })
        .join("\n");
    })
    .with({ type: "listItem" }, (n) => blocks(n))
    .with({ type: "blockquote" }, (n) =>
      blocks(n)
        .split("\n")
        .map((line) => (line ? `> ${line}` : ">"))
        .join("\n"),
    )
    .with({ type: "codeBlock" }, (n) => {
      const code = (n.content ?? [])
        .map((child) => (child.type === "text" ? child.text : ""))
        .join("");
      const fence = codeFence(code);
      return `${fence}${n.attrs?.language ?? ""}\n${code}\n${fence}`;
    })
    .with({ type: "text" }, { type: "hardBreak" }, (n) => inline([n]))
    .exhaustive();
}

// 자식 블록들을 빈 줄로 띄워 이어 붙입니다. 내용이 없는 블록은 뺍니다.
function blocks(node: RichNode | RichDoc): string {
  const children = "content" in node ? (node.content ?? []) : [];
  return children
    .map(block)
    .filter((text) => text.trim() !== "")
    .join("\n\n");
}

// Tiptap JSON(RichDoc)을 같은 뜻의 마크다운으로 바꿉니다.
export function richDocToMarkdown(doc: RichDoc): string {
  return blocks(doc);
}

// 마크다운 원문에서 ```로 감싼 코드 블록을 꺼냅니다. 시드 검사가 해설에 실린 코드를 실제로 돌려 보는 데 씁니다.
export function markdownCodeBlocks(source: string): { language: string; code: string }[] {
  const found: { language: string; code: string }[] = [];
  // 정규식 설명: 줄 처음의 백틱 3개 이상(\1로 같은 길이를 다시 찾음), 언어 이름, 줄바꿈, 코드, 닫는 백틱 줄.
  const pattern = /^(`{3,})([^\n`]*)\n([\s\S]*?)\n\1[ \t]*$/gm;
  for (const match of source.matchAll(pattern)) {
    found.push({ language: (match[2] ?? "").trim(), code: match[3] ?? "" });
  }
  return found;
}
