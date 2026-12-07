// 학습 노트에 쓰는 서식 편집기입니다(Tiptap). 굵게·기울임·코드·소제목·목록·코드 블록을 쓸 수 있습니다.
"use client";

import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { type RichDoc, richDocSchema } from "@unravel/domain";
import { useId } from "react";
import { cx } from "../lib/cx";
import styles from "./rich-text-editor.module.scss";

// 받는 값입니다. value와 onChange는 문서(RichDoc, Tiptap JSON)를 주고받습니다.
export type RichTextEditorProps = {
  label: string;
  value: RichDoc;
  onChange: (doc: RichDoc) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
};

// 도구 버튼 하나입니다: 이름, 지금 켜져 있는지, 눌렀을 때 할 일.
type Command = { key: string; label: string; isActive: boolean; run: () => void };

// 문서 모양(RichDoc)에 없는 기능(링크·밑줄·취소선·가로줄·이미지)은 꺼 둡니다. 편집기에서 만들 수 있는 것과 저장할 때 검증(richDocSchema)이 허용하는 것이 어긋나지 않게 하기 위해서입니다.
export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = "",
  error,
  hint,
}: RichTextEditorProps) {
  // 레이블·도움말·오류를 편집 영역과 이어 줄 고유 id입니다.
  const id = useId();
  const labelId = `${id}-label`;
  // 오류와 도움말 가운데 있는 것의 id만 이어 붙입니다.
  const describedBy = cx(error ? `${id}-error` : null, hint ? `${id}-hint` : null);
  // Tiptap 편집기를 만듭니다.
  const editor = useEditor({
    // 서버에서는 편집기를 그리지 않고 브라우저에서 그립니다. 서버가 그린 화면과 어긋나는 것(하이드레이션 오류)을 막는 설정입니다.
    immediatelyRender: false,
    extensions: [
      // 기본 기능 묶음(StarterKit)에서 쓰지 않는 것을 끕니다. 소제목은 h2·h3만 허용합니다.
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
        underline: false,
        strike: false,
        horizontalRule: false,
      }),
      // 내용이 비었을 때 보여 줄 안내 글자입니다.
      Placeholder.configure({ placeholder }),
    ],
    // 처음 내용입니다.
    content: value,
    editorProps: {
      // 편집 영역(div)에 붙일 속성입니다. 진짜 <textarea>가 아니므로 role="textbox"와 이름·설명·오류 상태를 직접 알려 줍니다.
      attributes: {
        class: styles.content ?? "",
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelId,
        // 값이 있을 때만 속성을 넣습니다. ...(조건 ? {…} : {})는 "조건이 맞을 때만 이 칸을 더한다"는 문법입니다.
        ...(describedBy ? { "aria-describedby": describedBy } : {}),
        ...(error ? { "aria-invalid": "true" } : {}),
      },
    },
    // 내용이 바뀔 때마다 불립니다.
    onUpdate: ({ editor: current }) => {
      // 편집기가 내놓은 JSON을 스키마로 확인하고, 통과한 것만 부모에게 넘깁니다.
      const parsed = richDocSchema.safeParse(current.getJSON());
      if (parsed.success) onChange(parsed.data);
    },
  });

  // 도구 버튼 목록을 만듭니다. useEditorState는 편집기 상태(커서 위치의 서식 등)가 바뀔 때만 다시 계산합니다.
  const commands = useEditorState({
    editor,
    // 편집기가 아직 준비되지 않았으면 빈 목록입니다.
    selector: ({ editor: e }): Command[] =>
      e
        ? [
            {
              key: "bold",
              label: "굵게",
              // 커서가 굵은 글자 위에 있으면 true입니다.
              isActive: e.isActive("bold"),
              // chain()은 명령을 이어 실행합니다. focus()로 편집 영역에 초점을 되돌린 뒤 서식을 켜고 끕니다.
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
      {/* 편집 영역은 <label>로 이을 수 있는 입력 요소가 아니라서, id를 붙인 글자를 aria-labelledby로 가리킵니다. */}
      <span id={labelId} className={styles.label}>
        {label}
      </span>
      <div className={styles.frame} data-invalid={error ? "true" : undefined}>
        {/* role="toolbar"는 "서식 도구 묶음"이라는 뜻입니다. */}
        <div role="toolbar" aria-label={`${label} 서식`} className={styles.toolbar}>
          {(commands ?? []).map((command) => (
            // 도구는 네이티브 <button>으로 만듭니다. type="button"이라 폼 안에 있어도 폼을 제출하지 않습니다.
            <button
              key={command.key}
              type="button"
              className={styles.tool}
              // aria-pressed는 켜고 끄는 버튼의 상태를 알립니다. 색뿐 아니라 "눌림"으로도 읽힙니다.
              aria-pressed={command.isActive}
              onClick={command.run}
            >
              {command.label}
            </button>
          ))}
        </div>
        {/* 실제 편집 영역입니다. */}
        <EditorContent editor={editor} />
      </div>
      {/* 도움말과 오류는 있을 때만 그립니다. id로 편집 영역과 이어져 있습니다. */}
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
