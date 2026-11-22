"use server";

import type { Note } from "@unravel/domain";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";

export async function saveNoteAction(slug: string, body: unknown): Promise<ActionResult<Note>> {
  const token = await sessionToken();
  return runAction(() => api().saveNote(token, slug, body));
}
