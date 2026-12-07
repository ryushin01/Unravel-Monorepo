// 문제마다 남기는 학습 노트 편집기입니다(Tiptap). 저장 버튼을 누르면 서버 액션으로 기록합니다.
"use client";

import type { Note, RichDoc } from "@unravel/domain";
import { Button, StatusMessage } from "@unravel/ui";
import { RichTextEditor } from "@unravel/ui/editor";
import { useState, useTransition } from "react";
import { formatDateTime } from "@/shared/lib";
import { saveNoteAction } from "../api/note-actions";
import styles from "./note.module.scss";

// initial은 서버에서 읽어 온 노트입니다.
export function NoteEditor({ slug, initial }: { slug: string; initial: Note }) {
  // 지금 편집 중인 내용입니다.
  const [doc, setDoc] = useState<RichDoc>(initial.body);
  // 저장 결과 문구와 색입니다.
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "danger" } | null>(null);
  // 마지막으로 저장한 시각입니다.
  const [updatedAt, setUpdatedAt] = useState(initial.updatedAt);
  // useTransition은 "기다리는 일"을 표시합니다. pending은 진행 중인지, startTransition은 그 일을 시작하는 함수입니다.
  // 저장하는 동안에도 화면이 멈추지 않고, pending으로 버튼을 막을 수 있습니다.
  const [pending, startTransition] = useTransition();

  // 저장 버튼을 누르면 실행됩니다.
  const save = () =>
    startTransition(async () => {
      // 서버 액션을 부릅니다. 결과는 { ok: true, data } 또는 { ok: false, message } 모양입니다.
      const result = await saveNoteAction(slug, doc);
      if (result.ok) {
        // 성공하면 저장 시각과 안내 문구를 바꿉니다.
        setUpdatedAt(result.data.updatedAt);
        setMessage({ text: "노트를 저장했습니다.", tone: "ok" });
      } else {
        // 실패하면 서버가 알려 준 이유를 보여 줍니다.
        setMessage({ text: result.message, tone: "danger" });
      }
    });

  return (
    <div className={styles.note}>
      {/* 편집기에 값과 "바뀌면 부를 함수"를 넘깁니다. hint는 입력칸 아래의 도움말입니다. */}
      <RichTextEditor
        label="나의 노트"
        value={doc}
        onChange={setDoc}
        placeholder="떠올린 아이디어, 놓쳤던 경우를 적어 두세요."
        hint={updatedAt ? `마지막 저장: ${formatDateTime(updatedAt)}` : "아직 저장하지 않았습니다."}
      />
      <div className={styles.row}>
        {/* 저장하는 동안에는 버튼을 막고 글자로도 진행 중임을 알립니다. */}
        <Button variant="primary" onClick={save} disabled={pending}>
          {pending ? "저장하는 중" : "노트 저장"}
        </Button>
        {/* 처음부터 그려 두는 안내 자리입니다. 내용이 바뀌면 화면 읽기 프로그램이 읽어 줍니다. */}
        <StatusMessage tone={message?.tone ?? "info"}>{message?.text}</StatusMessage>
      </div>
    </div>
  );
}
