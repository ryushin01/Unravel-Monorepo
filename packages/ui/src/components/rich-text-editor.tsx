"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { type RichDoc, richDocSchema } from "@unravel/domain";
import { useId } from "react";
import styles from "./rich-text-editor.module.scss";

export type RichTextEditorProps = {
  label: string;
  value: RichDoc;
  onChange: (doc: RichDoc) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
};

type Command = { key: string; label: string; isActive: boolean; run: () => void };

/**
 * Tiptap 서식 편집기. 문서 모양(RichDoc)에 없는 기능(링크·밑줄·취소선·가로줄·이미지)은 꺼 두어
 * 저장 검증(richDocSchema)과 어긋나지 않게 한다.
 */
export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = "",
  error,
  hint,
}: RichTextEditorProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
        underline: false,
        strike: false,
        horizontalRule: false,
      }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: styles.content ?? "",
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(error ? { "aria-invalid": "true" } : {}),
      },
    },
    onUpdate: ({ editor: current }) => {
      const parsed = richDocSchema.safeParse(current.getJSON());
      if (parsed.success) onChange(parsed.data);
    },
  });

  const commands = useEditorState({
    editor,
    selector: ({ editor: e }): Command[] =>
      e
        ? [
            {
              key: "bold",
              label: "굵게",
              isActive: e.isActive("bold"),
              run: () => e.chain().focus().toggleBold().run(),
            },
            {
              key: "italic",
              label: "기울임",
              isActive: e.isActive("italic"),
              run: () => e.chain().focus().toggleItalic().run(),
            },
            {
              key: "code",
              label: "코드",
              isActive: e.isActive("code"),
              run: () => e.chain().focus().toggleCode().run(),
            },
            {
              key: "h3",
              label: "소제목",
              isActive: e.isActive("heading", { level: 3 }),
              run: () => e.chain().focus().toggleHeading({ level: 3 }).run(),
            },
            {
              key: "ul",
              label: "목록",
              isActive: e.isActive("bulletList"),
              run: () => e.chain().focus().toggleBulletList().run(),
            },
            {
              key: "ol",
              label: "번호 목록",
              isActive: e.isActive("orderedList"),
              run: () => e.chain().focus().toggleOrderedList().run(),
            },
            {
              key: "pre",
              label: "코드 블록",
              isActive: e.isActive("codeBlock"),
              run: () => e.chain().focus().toggleCodeBlock().run(),
            },
          ]
        : [],
  });

  return (
    <div className={styles.root}>
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <div className={styles.frame} data-invalid={error ? "true" : undefined}>
        <div role="toolbar" aria-label={`${label} 서식`} className={styles.toolbar}>
          {(commands ?? []).map((command) => (
            <button
              key={command.key}
              type="button"
              className={styles.tool}
              aria-pressed={command.isActive}
              onClick={command.run}
            >
              {command.label}
            </button>
          ))}
        </div>
        <EditorContent editor={editor} />
      </div>
      {hint ? (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
