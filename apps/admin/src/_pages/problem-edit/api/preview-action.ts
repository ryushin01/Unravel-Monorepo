"use server";

import { MARKDOWN_LIMIT } from "@unravel/domain";
import { renderMarkdown } from "@unravel/markdown";
import type { ReactNode } from "react";
import { z } from "zod";
import { requireAdmin } from "@/shared/api/index.server";

const previewSchema = z.object({
  source: z.string().max(MARKDOWN_LIMIT),
  headingOffset: z.number().int().min(0).max(3),
});

/**
 * 편집 중인 마크다운을 유저 웹과 같은 서버 파이프라인(sanitize 포함)으로 그려 돌려준다.
 * 편집기(클라이언트)에는 unified·Shiki·KaTeX가 실리지 않는다. 운영자만 부를 수 있다.
 */
export async function previewMarkdownAction(
  input: unknown,
): Promise<{ ok: true; view: ReactNode } | { ok: false; message: string }> {
  await requireAdmin();
  const parsed = previewSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, message: `본문은 ${MARKDOWN_LIMIT.toLocaleString("en-US")}자까지입니다.` };
  const view = await renderMarkdown(parsed.data.source, {
    idPrefix: "preview",
    headingOffset: parsed.data.headingOffset,
  });
  return { ok: true, view };
}
