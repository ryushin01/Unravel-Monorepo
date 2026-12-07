import { MARKDOWN_LIMIT } from "@unravel/domain";
import { renderMarkdown } from "@unravel/markdown";
import type { ReactNode } from "react";
import { z } from "zod";

const previewSchema = z.object({
  source: z.string().max(MARKDOWN_LIMIT),
  headingOffset: z.number().int().min(0).max(3),
});

export type PreviewResult = { ok: true; view: ReactNode } | { ok: false; message: string };

/**
 * 편집 중인 마크다운을 유저 웹과 같은 파이프라인(sanitize 포함)으로 그린다.
 * 서버 액션(preview-action.ts)과 정적 데모의 브라우저 함수(preview-action.demo.ts)가 같이 쓴다.
 * 권한 확인은 부르는 쪽에서 한다.
 */
export async function renderPreview(input: unknown): Promise<PreviewResult> {
  const parsed = previewSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: `본문은 ${MARKDOWN_LIMIT.toLocaleString("en-US")}자까지입니다.` };
  const view = await renderMarkdown(parsed.data.source, {
    idPrefix: "preview",
    headingOffset: parsed.data.headingOffset,
  });
  return { ok: true, view };
}
