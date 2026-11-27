import {
  type MarkdownDoc,
  markdown,
  type RichNode,
  doc as richDoc,
  richDocToMarkdown,
} from "@unravel/domain";

// 시드 문제를 짧게 쓰는 도우미. 1.4.0까지 Tiptap JSON으로 적던 문장(p·t·h·ul·ol·codeBlock)을 그대로 두고,
// doc()이 같은 뜻의 마크다운으로 바꿔 { type: "markdown" }으로 담는다(시드 변환). 글자 속 마크다운 기호는
// 이스케이프되므로 화면 글자는 1.4.0과 같다. 수식·표처럼 Tiptap에 없던 것은 md()로 마크다운을 직접 넣는다.

export { codeBlock, h, ol, p, t, ul } from "@unravel/domain";

/** 마크다운 원문을 그대로 넣는 블록(수식 $…$, 표 등) */
export type RawMarkdown = { markdown: string };
export const md = (source: string): RawMarkdown => ({ markdown: source });

export function doc(...blocks: (RichNode | RawMarkdown)[]): MarkdownDoc {
  return markdown(
    blocks
      .map((block) => ("markdown" in block ? block.markdown : richDocToMarkdown(richDoc(block))))
      .filter((text) => text.trim() !== "")
      .join("\n\n"),
  );
}
