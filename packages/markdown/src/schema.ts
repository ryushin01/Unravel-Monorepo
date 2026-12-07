// rehype-sanitize의 허용 목록입니다. "여기 적힌 태그·속성만 통과"시키는 방식(화이트리스트)이라, 모르는 것은 모두 걸러집니다.
// 기본(GitHub와 같은) 목록에 KaTeX 수식과 Shiki 코드 색에 필요한 것만 더했습니다.
// - 마크다운 원문 속 HTML은 remark-rehype가 먼저 버리고, 여기서 한 번 더 거릅니다(두 겹).
// - 클래스는 정해진 이름만, style은 KaTeX 배치 값(em 단위 길이)과 Shiki 색 변수만 정규식으로 허용합니다.
// - 링크는 http·https·mailto와 같은 문서 안 앵커(#)만 남고, javascript: 같은 주소는 href가 지워집니다.
import { defaultSchema, type Options } from "rehype-sanitize";

// KaTeX가 붙이는 클래스 이름입니다(KaTeX 0.19 기준). 0.18부터 내부 클래스 다수에 katex- 접두사가 붙었습니다. KaTeX를 올리면 이 목록도 확인합니다.
const KATEX_CLASS =
  /^(?:katex|katex-[a-z-]+|mord|mop|mbin|mrel|mopen|mclose|mpunct|minner|mspace|mtight|mfrac|msupsub|vlist|vlist-[a-z0-9]+|pstrut|reset-size\d+|size\d+|frac-line|nulldelimiter|delimsizing|delimsizinginner|delimcenter|op-symbol|small-op|large-op|op-limits|accent|accent-body|accent-full|accentunder|(?:over|under)line(?:-line)?|sqrt|root|hide-tail|svg-align|stretchy|mathnormal|mathit|mathbf|mathrm|mathsf|mathtt|mathcal|mathbb|mathscr|mathfrak|math(?:bold(?:frak|sf)|itsf|sfit)|mainrm|boldsymbol|amsrm|textrm|textbf|textit|texttt|textsf|textmd|textup|text|text(?:bb|bold(?:frak|sf)|frak|itsf|scr)|mult|enclosing|arraycolsep|col-align-[lcr]|mtable|mtr-glue|mml-eqn-num|vertical-separator|newline|allowbreak|nobreak|clap|llap|rlap|cancel-pad|cancel-lap|fbox|boxpad|fcolorbox|colorbox|eqn-num|fleqn|leqno|delim-size\d|halfarrow-[a-z]+|brace-[a-z]+|x-arrow|x-arrow-pad|cd-(?:arrow-pad|label-left|label-right|vert-arrow)|angl|anglpad|reflectbox|mover|munder|displaystyle|bin|rel|open|close|punct|inner)$/;

// KaTeX가 붙이는 배치용 style입니다. height·top·margin 같은 길이 값만 허용합니다.
const KATEX_STYLE =
  /^(?:\s*(?:height|depth|top|bottom|vertical-align|margin-right|margin-left|margin-top|padding-left|padding-right|min-width|width|border-bottom-width|border-top-width|border-right-width|border-left-width|left|right|position|line-height|font-size|max-width)\s*:\s*-?[0-9.]*(?:em|px|%)?\s*;?)+$/;

// Shiki의 두 테마 색 변수(--shiki-dark:#abc;--shiki-light:#def)와 글꼴 모양만 허용합니다.
const SHIKI_STYLE =
  /^(?:\s*(?:--shiki-(?:dark|light)(?:-font-style|-font-weight|-text-decoration)?\s*:\s*(?:#[0-9a-fA-F]{3,8}|inherit|italic|bold|normal|underline|none)|--shiki-(?:dark|light)-bg\s*:\s*#[0-9a-fA-F]{3,8})\s*;?)+$/;

// 수식을 화면 읽기 프로그램에 전하는 MathML 태그입니다.
const MATHML_TAGS = [
  "math",
  "semantics",
  "annotation",
  "mrow",
  "mi",
  "mn",
  "mo",
  "ms",
  "mtext",
  "mspace",
  "msup",
  "msub",
  "msubsup",
  "mfrac",
  "msqrt",
  "mroot",
  "mover",
  "munder",
  "munderover",
  "mtable",
  "mtr",
  "mtd",
  "mstyle",
  "mpadded",
  "menclose",
  "mphantom",
];

// MathML 태그에 허용하는 속성입니다.
const MATHML_ATTRS = [
  "xmlns",
  "display",
  "encoding",
  "mathvariant",
  "stretchy",
  "fence",
  "separator",
  "lspace",
  "rspace",
  "accent",
  "accentunder",
  "linethickness",
  "minsize",
  "maxsize",
  "movablelimits",
  "columnalign",
  "rowspacing",
  "columnspacing",
  "scriptlevel",
  "displaystyle",
  "width",
  "height",
  "depth",
  "voffset",
  "notation",
];

// 제목 id는 렌더링할 때 정한 접두사(md-…)로만 시작해야 합니다. 페이지의 다른 id와 겹치지 않습니다. \p{L}은 "모든 언어의 글자"라 한글 제목도 됩니다.
const MD_ID = /^md-[a-z0-9-]+-[\p{L}\p{N}_-]*$/u;

// 기본 목록의 속성 규칙입니다.
const base = defaultSchema.attributes ?? {};

// 한 태그의 속성 규칙 목록 타입입니다.
type Definitions = NonNullable<Options["attributes"]>[string];

// 기본 목록에서 className 규칙을 빼고 우리 규칙으로 바꿀 때 씁니다(규칙은 글자이거나 [이름, 값…] 배열입니다).
function withoutClassName(list: Definitions | undefined): Definitions {
  return (list ?? []).filter((attr) => (typeof attr === "string" ? attr : attr[0]) !== "className");
}

// 최종 허용 목록입니다.
export const sanitizeSchema: Options = {
  ...defaultSchema,
  // id 앞에 접두사를 다시 붙이지 않습니다. rehype-slug가 이미 md-…를 붙였고, 대신 id의 모양을 위 정규식으로 묶습니다.
  clobberPrefix: "",
  clobber: [],
  tagNames: [
    // input(체크박스)과 img는 뺍니다. 바깥 이미지는 오프라인에서 깨지고 방문 추적에 쓰일 수 있습니다.
    ...(defaultSchema.tagNames ?? []).filter((tag) => tag !== "input" && tag !== "img"),
    "figure",
    "figcaption",
    "svg",
    "path",
    "line",
    ...MATHML_TAGS,
  ],
  // 링크 주소로 허용하는 종류입니다. src는 아무것도 허용하지 않습니다.
  protocols: { href: ["http", "https", "mailto"], src: [], cite: ["http", "https"] },
  attributes: {
    ...base,
    // 모든 태그에서 id는 빼고(제목에만 따로 허용), aria-hidden="true"는 허용합니다.
    "*": [...(base["*"] ?? []).filter((attr) => attr !== "id"), ["ariaHidden", "true"]],
    a: [...withoutClassName(base.a), ["className", "headingAnchor"]],
    h1: [["id", MD_ID]],
    h2: [["id", MD_ID]],
    h3: [["id", MD_ID]],
    h4: [["id", MD_ID]],
    h5: [["id", MD_ID]],
    h6: [["id", MD_ID]],
    // span에는 KaTeX·Shiki가 쓰는 클래스와 style만 허용합니다.
    span: [
      ["className", KATEX_CLASS, "srOnly", "line"],
      ["style", KATEX_STYLE, SHIKI_STYLE],
    ],
    div: [["className", "codeScroll"], ["role", "region"], "ariaLabel", "tabIndex"],
    figure: [["className", "codeBlock"]],
    figcaption: [["className", "codeLang"]],
    svg: ["xmlns", "width", "height", "viewBox", "preserveAspectRatio"],
    path: ["d"],
    line: ["x1", "y1", "x2", "y2", "strokeWidth"],
    math: [...MATHML_ATTRS],
    annotation: ["encoding"],
    // 나머지 MathML 태그에는 같은 속성 목록을 한꺼번에 붙입니다.
    ...Object.fromEntries(
      MATHML_TAGS.filter((tag) => tag !== "math" && tag !== "annotation").map((tag) => [
        tag,
        MATHML_ATTRS,
      ]),
    ),
  },
};
