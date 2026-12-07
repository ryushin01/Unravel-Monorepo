// 정적 데모 빌드에서 preview-action.ts(서버 액션) 대신 연결되는 파일입니다.
// 서버가 없어 같은 마크다운 파이프라인(위험한 태그를 걸러 내는 sanitize 포함)을 브라우저에서 돌립니다.
import { requireAdmin } from "@/shared/api/index.server";
import { type PreviewResult, renderPreview } from "../lib/render-preview";

// 운영자인지 확인한 뒤 미리보기를 그립니다.
export async function previewMarkdownAction(input: unknown): Promise<PreviewResult> {
  await requireAdmin();
  return renderPreview(input);
}
