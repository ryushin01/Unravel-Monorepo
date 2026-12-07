// 학습 노트의 모양입니다.
import { z } from "zod";
import { richDocSchema } from "./rich-text";

// 본문은 Tiptap JSON이고, 아직 저장한 적이 없으면 updatedAt이 null입니다.
export const noteSchema = z.object({
  body: richDocSchema,
  updatedAt: z.string().nullable(),
});

export type Note = z.infer<typeof noteSchema>;

// 노트에 쓸 수 있는 글자 수의 한도입니다.
export const NOTE_TEXT_LIMIT = 5_000;
