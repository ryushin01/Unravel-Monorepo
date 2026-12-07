// 마크다운 파이프라인에 끼우는 작은 rehype 플러그인들입니다. rehype 플러그인은 HTML 나무(hast)를 받아 고치는 함수입니다.
import type { Element, ElementContent, Root } from "hast";
import { toString as hastToString } from "hast-util-to-string";
import { SKIP, visit } from "unist-util-visit";
import { LANGUAGE_LABELS } from "./highlighter";

// h1~h6 태그 이름을 알아보는 정규식입니다. 괄호 안의 숫자를 꺼내 씁니다.
const HEADING = /^h([1-6])$/;

// 문서 안의 제목을 페이지 구조에 맞춰 낮춥니다(예: 본문의 ##를 h3로). 가장 깊어도 h6까지입니다.
export function rehypeShiftHeadings(options: { offset: number }) {
  return (tree: Root) => {
    if (!options.offset) return;
    // visit은 나무의 모든 요소를 한 번씩 방문합니다.
    visit(tree, "element", (node) => {
      const level = HEADING.exec(node.tagName)?.[1];
      if (level) node.tagName = `h${Math.min(6, Number(level) + options.offset)}`;
    });
  };
}

// 글자 노드를 만드는 도우미입니다.
function text(value: string): ElementContent {
  return { type: "text", value };
}

// 제목 옆 앵커 링크 안에 넣을 내용입니다: 화면 읽기 프로그램용 이름과, 눈에만 보이는 '#'.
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

// rehype-pretty-code가 코드 블록의 figure에 붙이는 표시 속성입니다.
const FIGURE = "data-rehype-pretty-code-figure";

// 코드 블록의 언어 이름을 읽습니다. 없으면 일반 글자(plaintext)로 봅니다.
function languageOf(pre: Element): string {
  const value = pre.properties["data-language"];
  return typeof value === "string" && value ? value : "plaintext";
}

// pretty-code가 남긴 속성(data-*, tabindex, style)을 걷어 내고, 줄마다 class="line"만 답니다.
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

// 코드 블록(figure > pre)에 언어 이름표를 달고, 가로로 넘치는 코드를 키보드로도 스크롤할 수 있게 이름 있는 영역(role=region, tabindex=0)으로 감쌉니다.
export function rehypeCodeLabel() {
  return (tree: Root) => {
    visit(tree, "element", (node) => {
      // 코드 블록이 아닌 요소는 건너뜁니다.
      if (node.tagName !== "figure" || !(FIGURE in node.properties)) return;
      // figure의 자식 가운데 pre 요소를 찾습니다. "child is Element"는 찾은 값의 타입을 좁혀 줍니다.
      const pre = node.children.find(
        (child): child is Element => child.type === "element" && child.tagName === "pre",
      );
      // SKIP을 돌려주면 이 요소의 안쪽은 방문하지 않습니다.
      if (!pre) return SKIP;
      const language = languageOf(pre);
      // 목록에 있는 언어면 보기 좋은 이름을, 아니면 언어 이름 그대로(안전한 글자일 때만), 그것도 아니면 '코드'를 씁니다.
      const label =
        LANGUAGE_LABELS[language] ?? (/^[\w+#.-]{1,20}$/.test(language) ? language : "코드");
      node.properties = { className: ["codeBlock"] };
      // figure 안을 "언어 이름표 + 스크롤 영역(코드)"으로 바꿉니다.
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
