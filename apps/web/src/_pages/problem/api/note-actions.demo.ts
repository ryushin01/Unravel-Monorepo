// 정적 데모 빌드에서 note-actions.ts(서버 액션) 대신 연결되는 파일입니다.
// 서버가 없으므로 "use server" 없이 브라우저 안의 서비스(PGlite)를 바로 부릅니다. 함수 이름과 모양은 같습니다.
import type { Note } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 브라우저에 저장된 로그인 정보로 노트를 저장합니다.
export async function saveNoteAction(slug: string, body: unknown): Promise<ActionResult<Note>> {
  const token = await sessionToken();
  return runAction(() => api().saveNote(token, slug, body));
}
