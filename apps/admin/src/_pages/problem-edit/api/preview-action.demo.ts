// 정적 데모 빌드에서 preview-action.ts(서버 액션) 대신 쓰인다. 서버가 없어 같은 파이프라인(sanitize 포함)을 브라우저에서 돌린다.
import { requireAdmin } from "@/shared/api/index.server";
import { type PreviewResult, renderPreview } from "../lib/render-preview";

export async function previewMarkdownAction(input: unknown): Promise<PreviewResult> {
  await requireAdmin();
  return renderPreview(input);
}
