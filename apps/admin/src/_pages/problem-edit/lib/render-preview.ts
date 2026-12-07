// 편집 중인 마크다운을 유저 웹과 같은 파이프라인(sanitize 포함)으로 그리는 함수입니다.
// 서버 액션(preview-action.ts)과 정적 데모의 브라우저 함수(preview-action.demo.ts)가 같은 코드를 쓰도록 여기로 모았습니다. 권한 확인은 부르는 쪽에서 합니다.
import { MARKDOWN_LIMIT } from "@unravel/domain";
import { renderMarkdown } from "@unravel/markdown";
import type { ReactNode } from "react";
import { z } from "zod";

// 받을 값의 모양을 zod로 적어 둡니다. 본문은 길이 한도까지, 제목 단계 내림은 0~3의 정수만 받습니다.
const previewSchema = z.object({
  source: z.string().max(MARKDOWN_LIMIT),
  headingOffset: z.number().int().min(0).max(3),
});

// 결과는 성공(그려진 화면)과 실패(문구) 가운데 하나입니다. ok로 구별하는 판별 유니온입니다.
export type PreviewResult = { ok: true; view: ReactNode } | { ok: false; message: string };

// input은 밖에서 온 값이라 unknown으로 받고 먼저 검증합니다.
export async function renderPreview(input: unknown): Promise<PreviewResult> {
  // safeParse는 오류를 던지지 않고 { success, data } 모양으로 결과를 돌려줍니다.
  const parsed = previewSchema.safeParse(input);
  // 한도를 넘으면 그리지 않고 문구를 돌려줍니다. toLocaleString("en-US")는 20000을 20,000처럼 적습니다.
  if (!parsed.success)
    return { ok: false, message: `본문은 ${MARKDOWN_LIMIT.toLocaleString("en-US")}자까지입니다.` };
  // 마크다운을 React 요소로 바꿉니다. idPrefix는 미리보기의 제목 id가 화면의 다른 id와 겹치지 않게 앞에 붙이는 글자입니다.
  const view = await renderMarkdown(parsed.data.source, {
    idPrefix: "preview",
    headingOffset: parsed.data.headingOffset,
  });
  return { ok: true, view };
}
