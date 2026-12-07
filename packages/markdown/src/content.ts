// 문제 본문을 그리는 입구입니다.
import { type ContentDoc, toMarkdownSource } from "@unravel/domain";
import type { ReactNode } from "react";
import { type RenderOptions, renderMarkdown } from "./render";

// 본문이 마크다운이든 옛 Tiptap JSON이든 먼저 마크다운 원문으로 바꾼 뒤 같은 파이프라인으로 그립니다.
export function renderContent(content: ContentDoc, options: RenderOptions): Promise<ReactNode> {
  return renderMarkdown(toMarkdownSource(content), options);
}
