import { match } from "ts-pattern";
import { z } from "zod";
import { type RichDoc, type RichMark, type RichNode, richDocSchema } from "./rich-text";

// 문제 설명·단계별 해설·모범 답안 해설의 본문 형식.
// 1.5.0부터 백오피스는 마크다운({ type: "markdown", source })으로 저장한다. 그 전에 Tiptap JSON(RichDoc)으로
// 저장된 행도 그대로 읽을 수 있게 두 형식을 함께 받고, 화면에 그릴 때는 richDocToMarkdown으로 마크다운으로 바꿔
// 같은 파이프라인(@unravel/markdown)을 지나게 한다. 그래서 DB 마이그레이션 없이 옛 데이터도 같은 모양으로 보인다.

export const MARKDOWN_LIMIT = 20_000;

export const markdownDocSchema = z.object({
  type: z.literal("markdown"),
  source: z
    .string()
    .max(MARKDOWN_LIMIT, `본문은 ${MARKDOWN_LIMIT.toLocaleString("en-US")}자까지입니다.`),
});

export type MarkdownDoc = z.infer<typeof markdownDocSchema>;

/** 새 형식(마크다운)과 옛 형식(Tiptap JSON)을 함께 받는다. */
export const contentDocSchema = z.union([markdownDocSchema, richDocSchema]);

export type ContentDoc = MarkdownDoc | RichDoc;

export const markdown = (source: string): MarkdownDoc => ({ type: "markdown", source });

/** 어느 형식이든 마크다운 원문으로 바꾼다. 백오피스 편집기와 렌더링이 같은 원문을 쓴다. */
export function toMarkdownSource(content: ContentDoc): string {
  return content.type === "markdown" ? content.source : richDocToMarkdown(content);
}

// ---- RichDoc → 마크다운 ----

/** 글자 그대로 보여야 하는 마크다운·GFM·수식 기호를 백슬래시로 막는다. */
function escapeText(text: string): string {
  return text.replace(/[\\`*_[\]<>$|~]/g, (char) => `\\${char}`);
}

/** 줄 맨 앞에서 제목·목록·인용·가로줄로 읽히는 글자를 막는다. */
function escapeLineStart(line: string): string {
  return line.replace(/^(\s*)([#+=-])/, "$1\\$2").replace(/^(\s*)(\d+)([.)])/, "$1$2\\$3");
}

function inlineCode(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/g)].map((m) => m[0].length));
  const fence = "`".repeat(longest + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${fence}${pad}${text}${pad}${fence}`;
}

function withMarks(text: string, marks: RichMark[] | undefined): string {
  const types = new Set((marks ?? []).map((mark) => mark.type));
  if (types.has("code")) {
    let out = inlineCode(text);
    if (types.has("italic")) out = `*${out}*`;
    if (types.has("bold")) out = `**${out}**`;
    return out;
  }
  let out = escapeText(text);
  // 앞뒤 공백은 강조 밖으로 뺀다(CommonMark는 공백으로 시작·끝나는 강조를 인정하지 않는다).
  const lead = out.match(/^\s*/)?.[0] ?? "";
  const trail = out.match(/\s*$/)?.[0] ?? "";
  const core = out.slice(lead.length, out.length - trail.length);
  if (!core) return out;
  out = core;
  if (types.has("italic")) out = `*${out}*`;
  if (types.has("bold")) out = `**${out}**`;
  return `${lead}${out}${trail}`;
}

function inline(nodes: RichNode[] | undefined): string {
  return (nodes ?? [])
    .map((node) => {
      if (node.type === "text") return withMarks(node.text, node.marks);
      if (node.type === "hardBreak") return "\\\n";
      return inline("content" in node ? node.content : undefined);
    })
    .join("");
}

function indent(text: string, by: string): string {
  return text
    .split("\n")
    .map((line, index) => (index === 0 || line === "" ? line : `${by}${line}`))
    .join("\n");
}

function codeFence(code: string): string {
  const longest = Math.max(0, ...[...code.matchAll(/`{3,}/g)].map((m) => m[0].length));
  return "`".repeat(Math.max(3, longest + 1));
}

function block(node: RichNode): string {
  // 노드 종류가 늘면 exhaustive()가 바꾸지 않은 종류를 타입 오류로 알려 준다.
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

function blocks(node: RichNode | RichDoc): string {
  const children = "content" in node ? (node.content ?? []) : [];
  return children
    .map(block)
    .filter((text) => text.trim() !== "")
    .join("\n\n");
}

/** Tiptap JSON(RichDoc)을 같은 뜻의 마크다운으로 바꾼다. 글자 속 마크다운 기호는 이스케이프한다. */
export function richDocToMarkdown(doc: RichDoc): string {
  return blocks(doc);
}

/** 마크다운 원문에서 펜스 코드 블록을 꺼낸다(시드 검사가 해설 코드를 실제로 돌려 보는 데 쓴다). */
export function markdownCodeBlocks(source: string): { language: string; code: string }[] {
  const found: { language: string; code: string }[] = [];
  const pattern = /^(`{3,})([^\n`]*)\n([\s\S]*?)\n\1[ \t]*$/gm;
  for (const match of source.matchAll(pattern)) {
    found.push({ language: (match[2] ?? "").trim(), code: match[3] ?? "" });
  }
  return found;
}
