// 편집 중인 마크다운을 미리 그려 주는 서버 액션입니다("use server"라 서버에서만 실행됩니다).
// 유저 웹과 같은 파이프라인으로 그리므로 미리보기와 실제 화면이 같습니다. unified·Shiki·KaTeX 같은 무거운 도구가 편집기(브라우저) 번들에 실리지 않습니다.
"use server";

import { requireAdmin } from "@/shared/api/index.server";
import { type PreviewResult, renderPreview } from "../lib/render-preview";

// input이 unknown인 이유: 브라우저가 보낸 값은 믿을 수 없어 renderPreview가 zod로 검증합니다.
export async function previewMarkdownAction(input: unknown): Promise<PreviewResult> {
  // 서버 액션은 누구나 주소를 알면 부를 수 있는 공개 창구입니다. 그래서 액션마다 권한을 다시 확인합니다.
  await requireAdmin();
  return renderPreview(input);
}
