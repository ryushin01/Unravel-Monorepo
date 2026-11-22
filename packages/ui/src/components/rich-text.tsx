import type { RichDoc, RichMark, RichNode } from "@unravel/domain";
import type { ReactNode } from "react";
import styles from "./rich-text.module.scss";
import { ScrollRegion } from "./scroll-region";

function withMarks(text: string, marks: RichMark[] | undefined, key: number): ReactNode {
  let node: ReactNode = text;
  for (const mark of marks ?? []) {
    if (mark.type === "bold") node = <strong>{node}</strong>;
    else if (mark.type === "italic") node = <em>{node}</em>;
    else node = <code className={styles.inlineCode}>{node}</code>;
  }
  return <span key={key}>{node}</span>;
}

function renderChildren(nodes: RichNode[] | undefined, headingOffset: number): ReactNode[] {
  return (nodes ?? []).map((node, index) => renderNode(node, index, headingOffset));
}

function renderNode(node: RichNode, key: number, headingOffset: number): ReactNode {
  switch (node.type) {
    case "text":
      return withMarks(node.text, node.marks, key);
    case "hardBreak":
      return <br key={key} />;
    case "paragraph":
      return <p key={key}>{renderChildren(node.content, headingOffset)}</p>;
    case "heading": {
      const level = Math.min(6, node.attrs.level + headingOffset);
      const Tag = level <= 2 ? "h2" : level === 3 ? "h3" : level === 4 ? "h4" : "h5";
      return <Tag key={key}>{renderChildren(node.content, headingOffset)}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{renderChildren(node.content, headingOffset)}</ul>;
    case "orderedList":
      return (
        <ol key={key} start={node.attrs?.start}>
          {renderChildren(node.content, headingOffset)}
        </ol>
      );
    case "listItem":
      return <li key={key}>{renderChildren(node.content, headingOffset)}</li>;
    case "blockquote":
      return <blockquote key={key}>{renderChildren(node.content, headingOffset)}</blockquote>;
    case "codeBlock": {
      const code = (node.content ?? [])
        .map((child) => (child.type === "text" ? child.text : ""))
        .join("");
      return (
        // 가로 스크롤이 생기는 코드 블록은 키보드로도 스크롤할 수 있게 초점을 받는다.
        <ScrollRegion key={key} label="코드 예시" className={styles.codeBlock}>
          <pre>
            <code>{code}</code>
          </pre>
        </ScrollRegion>
      );
    }
    default:
      return null;
  }
}

/**
 * Tiptap JSON을 HTML 문자열 없이 React 요소로 그린다.
 * headingOffset: 문서 안의 h2를 페이지 구조에 맞춰 h3 등으로 내릴 때 쓴다.
 */
export function RichTextView({
  doc,
  headingOffset = 0,
  className,
}: {
  doc: RichDoc;
  headingOffset?: number;
  className?: string;
}) {
  return (
    <div className={[styles.prose, className].filter(Boolean).join(" ")}>
      {renderChildren(doc.content, headingOffset)}
    </div>
  );
}
