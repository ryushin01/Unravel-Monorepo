import { z } from "zod";
import { richDocSchema } from "./rich-text";

export const noteSchema = z.object({
  body: richDocSchema,
  updatedAt: z.string().nullable(),
});

export type Note = z.infer<typeof noteSchema>;

export const NOTE_TEXT_LIMIT = 5_000;
