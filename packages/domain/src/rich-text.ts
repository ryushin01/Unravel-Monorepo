import { z } from "zod";

// 문제 설명·해설·학습 노트는 Tiptap(ProseMirror) JSON의 일부만 허용해 저장한다.
// 화면에서는 HTML 문자열이 아니라 이 구조를 React 요소로 바꿔 그리므로 스크립트가 끼어들 틈이 없다.

const markSchema = z.object({
  type: z.enum(["bold", "italic", "code"]),
});

export type RichMark = z.infer<typeof markSchema>;

export type RichNode =
  | { type: "text"; text: string; marks?: RichMark[] }
  | { type: "hardBreak" }
  | { type: "paragraph"; content?: RichNode[] }
  | { type: "heading"; attrs: { level: 2 | 3 }; content?: RichNode[] }
  | { type: "bulletList"; content: RichNode[] }
  | { type: "orderedList"; attrs?: { start?: number }; content: RichNode[] }
  | { type: "listItem"; content: RichNode[] }
  | { type: "blockquote"; content: RichNode[] }
  | { type: "codeBlock"; attrs?: { language?: string | null }; content?: RichNode[] };

export const richNodeSchema: z.ZodType<RichNode> = z.lazy(() =>
  z.discriminatedUnion("type", [
    z.object({
      type: z.literal("text"),
      text: z.string().max(20_000),
      marks: z.array(markSchema).max(3).optional(),
    }),
    z.object({ type: z.literal("hardBreak") }),
    z.object({ type: z.literal("paragraph"), content: z.array(richNodeSchema).optional() }),
    z.object({
      type: z.literal("heading"),
      attrs: z.object({ level: z.union([z.literal(2), z.literal(3)]) }),
      content: z.array(richNodeSchema).optional(),
    }),
    z.object({ type: z.literal("bulletList"), content: z.array(richNodeSchema) }),
    z.object({
      type: z.literal("orderedList"),
      attrs: z.object({ start: z.number().int().optional() }).optional(),
      content: z.array(richNodeSchema),
    }),
    z.object({ type: z.literal("listItem"), content: z.array(richNodeSchema) }),
    z.object({ type: z.literal("blockquote"), content: z.array(richNodeSchema) }),
    z.object({
      type: z.literal("codeBlock"),
      attrs: z.object({ language: z.string().max(20).nullable().optional() }).optional(),
      content: z.array(richNodeSchema).optional(),
    }),
  ]),
);

export const richDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(richNodeSchema).max(400),
});

export type RichDoc = z.infer<typeof richDocSchema>;

export const emptyDoc = (): RichDoc => ({ type: "doc", content: [{ type: "paragraph" }] });

/** 검색·요약·글자 수 검사에 쓰는 평문 */
export function plainText(node: RichDoc | RichNode): string {
  if (node.type === "text") return node.text;
  if (node.type === "hardBreak") return "\n";
  const children = "content" in node && node.content ? node.content : [];
  const sep = node.type === "doc" || node.type.endsWith("List") ? "\n" : "";
  return children.map(plainText).join(sep);
}

/** Tiptap의 getJSON()이 내놓는 값을 허용한 모양으로 검증한다. 모르는 노드가 있으면 실패한다. */
export function parseRichDoc(value: unknown): RichDoc {
  return richDocSchema.parse(value);
}

// 시드 데이터를 짧게 쓰기 위한 도우미
export const t = (text: string, ...marks: RichMark["type"][]): RichNode =>
  marks.length
    ? { type: "text", text, marks: marks.map((type) => ({ type })) }
    : { type: "text", text };

type Inline = string | RichNode;
const inline = (parts: Inline[]): RichNode[] =>
  parts.map((part) => (typeof part === "string" ? t(part) : part));

export const p = (...parts: Inline[]): RichNode => ({ type: "paragraph", content: inline(parts) });
export const h = (level: 2 | 3, text: string): RichNode => ({
  type: "heading",
  attrs: { level },
  content: [t(text)],
});
export const ul = (...items: Inline[][]): RichNode => ({
  type: "bulletList",
  content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })),
});
export const ol = (...items: Inline[][]): RichNode => ({
  type: "orderedList",
  content: items.map((parts) => ({ type: "listItem", content: [p(...parts)] })),
});
export const codeBlock = (code: string, language = "javascript"): RichNode => ({
  type: "codeBlock",
  attrs: { language },
  content: [t(code)],
});
export const doc = (...content: RichNode[]): RichDoc => ({ type: "doc", content });
