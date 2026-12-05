import type { Note } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

// 정적 데모 빌드에서 note-actions.ts(서버 액션) 대신 쓰인다.
export async function saveNoteAction(slug: string, body: unknown): Promise<ActionResult<Note>> {
  const token = await sessionToken();
  return runAction(() => api().saveNote(token, slug, body));
}
