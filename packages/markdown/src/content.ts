import { type ContentDoc, toMarkdownSource } from "@unravel/domain";
import type { ReactNode } from "react";
import { type RenderOptions, renderMarkdown } from "./render";

/** 문제 본문(마크다운 또는 옛 Tiptap JSON)을 같은 파이프라인으로 그린다. */
export function renderContent(content: ContentDoc, options: RenderOptions): Promise<ReactNode> {
  return renderMarkdown(toMarkdownSource(content), options);
}
