import type { Element, ElementContent, Root } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import { SKIP, visit } from "unist-util-visit";
import { LANGUAGE_LABELS } from "./highlighter";

// 파이프라인에 끼우는 작은 rehype 플러그인들

const HEADING = /^h([1-6])$/;

/** 문서 안 제목을 페이지 구조에 맞춰 내린다(예: 본문 ##를 h3로). 가장 깊어도 h6. */
export function rehypeShiftHeadings(options: { offset: number }) {
  return (tree: Root) => {
    if (!options.offset) return;
    visit(tree, "element", (node) => {
      const level = HEADING.exec(node.tagName)?.[1];
      if (level) node.tagName = `h${Math.min(6, Number(level) + options.offset)}`;
    });
  };
}

function text(value: string): ElementContent {
  return { type: "text", value };
}

/** 제목 앵커 링크 안에 넣을 내용: 화면 읽기 프로그램용 이름 + 눈에만 보이는 '#' */
export function anchorContent(heading: Element): ElementContent[] {
  return [
    {
      type: "element",
      tagName: "span",
      properties: { className: ["srOnly"] },
      children: [text(`‘${hastToString(heading)}’ 제목으로 바로 가는 링크`)],
    },
    {
      type: "element",
      tagName: "span",
      properties: { ariaHidden: "true" },
      children: [text("#")],
    },
  ];
}

const FIGURE = "data-rehype-pretty-code-figure";

function languageOf(pre: Element): string {
  const value = pre.properties["data-language"];
  return typeof value === "string" && value ? value : "plaintext";
}

/** pretty-code가 남긴 날것 속성(data-*·tabindex·style="display: grid")을 걷어 내고 줄마다 class="line"을 단다. */
function cleanCode(pre: Element): Element {
  visit(pre, "element", (node) => {
    if (node === pre || node.tagName === "code") {
      node.properties = {};
      return;
    }
    if ("data-line" in node.properties) node.properties = { className: ["line"] };
  });
  return pre;
}

/**
 * rehype-pretty-code가 만든 코드 블록(figure > pre)에 언어 이름표를 달고,
 * 가로로 넘치는 코드를 키보드로도 스크롤할 수 있게 이름 있는 영역(role=region, tabindex=0)으로 감싼다.
 */
export function rehypeCodeLabel() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      if (node.tagName !== "figure" || !(FIGURE in node.properties)) return;
      const pre = node.children.find(
        (child): child is Element => child.type === "element" && child.tagName === "pre",
      );
      if (!pre) return SKIP;
      const language = languageOf(pre);
      const label =
        LANGUAGE_LABELS[language] ?? (/^[\w+#.-]{1,20}$/.test(language) ? language : "코드");
      node.properties = { className: ["codeBlock"] };
      node.children = [
        {
          type: "element",
          tagName: "figcaption",
          properties: { className: ["codeLang"] },
          children: [text(label)],
        },
        {
          type: "element",
          tagName: "div",
          properties: {
            className: ["codeScroll"],
            role: "region",
            ariaLabel: `${label} 코드`,
            tabIndex: 0,
          },
          children: [cleanCode(pre)],
        },
      ];
      return SKIP;
    });
  };
}
