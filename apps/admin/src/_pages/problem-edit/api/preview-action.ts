"use server";

import { requireAdmin } from "@/shared/api/index.server";
import { type PreviewResult, renderPreview } from "../lib/render-preview";

/**
 * 편집 중인 마크다운을 유저 웹과 같은 서버 파이프라인(sanitize 포함)으로 그려 돌려준다.
 * 편집기(클라이언트)에는 unified·Shiki·KaTeX가 실리지 않는다. 운영자만 부를 수 있다.
 */
export async function previewMarkdownAction(input: unknown): Promise<PreviewResult> {
  await requireAdmin();
  return renderPreview(input);
}
