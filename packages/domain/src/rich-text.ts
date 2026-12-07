// Tiptap(ProseMirror) JSON의 스키마입니다. 학습 노트와 옛 형식의 문제 본문에 씁니다.
// 허용한 노드 종류만 받아 저장합니다. 화면에서는 HTML 글자가 아니라 이 구조를 React 요소로 바꿔 그리므로 스크립트가 끼어들 틈이 없습니다.
import { z } from "zod";

// 글자에 입히는 표시입니다: 굵게, 기울임, 코드.
const markSchema = z.object({
  type: z.enum(["bold", "italic", "code"]),
});

export type RichMark = z.infer<typeof markSchema>;

// 노드 하나입니다. type으로 구별하는 판별 유니온이라, 종류마다 가질 수 있는 칸이 다릅니다.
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

// 위 타입과 같은 뜻의 zod 스키마입니다. 노드 안에 노드가 들어가므로 z.lazy로 자기 자신을 가리킵니다.
export const richNodeSchema: z.ZodType<RichNode> = z.lazy(() =>
  // discriminatedUnion은 type 값을 먼저 보고 맞는 모양 하나만 검사합니다.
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

// 문서 전체입니다. 블록은 400개까지입니다.
export const richDocSchema = z.object({
  type: z.literal("doc"),
  content: z.array(richNodeSchema).max(400),
});

export type RichDoc = z.infer<typeof richDocSchema>;

// 빈 문서입니다(빈 문단 하나). 함수로 만들어 매번 새 객체를 돌려줍니다.
export const emptyDoc = (): RichDoc => ({ type: "doc", content: [{ type: "paragraph" }] });

// 문서를 꾸밈 없는 글자로 바꿉니다. 검색·요약·글자 수 검사에 씁니다.
export function plainText(node: RichDoc | RichNode): string {
  if (node.type === "text") return node.text;
  if (node.type === "hardBreak") return "\n";
  // 자식이 있으면 자식들을 다시 글자로 바꿔 이어 붙입니다(재귀).
  const children = "content" in node && node.content ? node.content : [];
  // 문서와 목록은 자식 사이에 줄바꿈을 넣습니다.
  const sep = node.type === "doc" || node.type.endsWith("List") ? "\n" : "";
  return children.map(plainText).join(sep);
}

// Tiptap의 getJSON()이 내놓는 값을 허용한 모양으로 검증합니다. 모르는 노드가 있으면 오류를 던집니다.
export function parseRichDoc(value: unknown): RichDoc {
  return richDocSchema.parse(value);
}

// 아래는 시드 데이터와 테스트에서 문서를 짧게 쓰기 위한 도우미입니다. t는 글자 조각입니다.
export const t = (text: string, ...marks: RichMark["type"][]): RichNode =>
  marks.length
    ? { type: "text", text, marks: marks.map((type) => ({ type })) }
    : { type: "text", text };

// 글자면 글자 조각으로 바꾸고, 이미 노드면 그대로 둡니다.
type Inline = string | RichNode;
const inline = (parts: Inline[]): RichNode[] =>
  parts.map((part) => (typeof part === "string" ? t(part) : part));

// 문단, 제목, 글머리 목록, 번호 목록, 코드 블록, 문서를 만드는 도우미입니다.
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
