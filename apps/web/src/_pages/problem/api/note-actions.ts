// 학습 노트를 저장하는 서버 액션입니다. 맨 위의 "use server"는 이 파일의 함수가 서버에서만 실행된다는 표시입니다.
// 브라우저에서 이 함수를 부르면 Next.js가 대신 서버로 요청을 보내 실행하고 결과를 돌려줍니다.
"use server";

import type { Note } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// body의 타입이 unknown인 이유: 브라우저가 보낸 값은 믿을 수 없으므로 서비스에서 zod로 다시 검증합니다.
export async function saveNoteAction(slug: string, body: unknown): Promise<ActionResult<Note>> {
  // 로그인 쿠키에서 토큰을 꺼냅니다. 누가 저장하는지는 서버가 정합니다.
  const token = await sessionToken();
  // runAction은 오류를 던지는 대신 { ok: false, message } 모양으로 돌려줍니다. 화면은 try/catch 없이 ok만 보면 됩니다.
  return runAction(() => api().saveNote(token, slug, body));
}
