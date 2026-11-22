"use client";

import type { Note, RichDoc } from "@unravel/domain";
import { Button, StatusMessage } from "@unravel/ui";
import { RichTextEditor } from "@unravel/ui/editor";
import { useState, useTransition } from "react";
import { formatDateTime } from "@/shared/lib";
import { saveNoteAction } from "../api/note-actions";
import styles from "./note.module.scss";

/** 문제마다 남기는 학습 노트(Tiptap). 저장 버튼으로 서버에 기록한다. */
export function NoteEditor({ slug, initial }: { slug: string; initial: Note }) {
  const [doc, setDoc] = useState<RichDoc>(initial.body);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" } | null>(null);
  const [updatedAt, setUpdatedAt] = useState(initial.updatedAt);
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      const result = await saveNoteAction(slug, doc);
      if (result.ok) {
        setUpdatedAt(result.data.updatedAt);
        setMessage({ text: "노트를 저장했습니다.", tone: "ok" });
      } else {
        setMessage({ text: result.message, tone: "danger" });
      }
    });

  return (
    <div className={styles.note}>
      <RichTextEditor
        label="나의 노트"
        value={doc}
        onChange={setDoc}
        placeholder="떠올린 아이디어, 놓쳤던 경우를 적어 두세요."
        hint={updatedAt ? `마지막 저장: ${formatDateTime(updatedAt)}` : "아직 저장하지 않았습니다."}
      />
      <div className={styles.row}>
        <Button variant="primary" onClick={save} disabled={pending}>
          {pending ? "저장하는 중" : "노트 저장"}
        </Button>
        <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
      </div>
    </div>
  );
}
