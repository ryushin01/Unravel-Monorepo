// 정적 데모 빌드에서 preview-action.ts(서버 액션) 대신 쓰인다. 서버가 없어 같은 파이프라인(sanitize 포함)을 브라우저에서 돌린다.
import { MARKDOWN_LIMIT } from "@unravel/domain";
import { renderMarkdown } from "@unravel/markdown";
import type { ReactNode } from "react";
import { z } from "zod";
import { requireAdmin } from "@/shared/api/index.server";

const previewSchema = z.object({
  source: z.string().max(MARKDOWN_LIMIT),
  headingOffset: z.number().int().min(0).max(3),
});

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
