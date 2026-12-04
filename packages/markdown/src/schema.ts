import { defaultSchema, type Options } from "rehype-sanitize";

// rehype-sanitize 허용 목록. 기본(GitHub와 같은) 스키마에 KaTeX·Shiki 결과에 필요한 것만 더한다.
// - 마크다운 원문 속 HTML은 remark-rehype가 애초에 버리고(allowDangerousHtml 꺼짐), 여기서 한 번 더 거른다.
// - 클래스는 정해진 이름만, style은 KaTeX 배치 값(em 단위 길이)과 Shiki 색 변수만 정규식으로 허용한다.
// - 링크는 http·https·mailto와 같은 문서 안 앵커(#)만 남고 javascript: 같은 주소는 href가 지워진다.

// KaTeX 0.19 기준. 0.18부터 내부 클래스 다수에 katex- 접두사가 붙었다(base → katex-base, strut → katex-strut,
// sizing·rule·tag 등). 나머지는 katex.css가 모양을 주는 이름과 HTML 출력이 붙이는 원자 종류(mord 등)다.
const KATEX_CLASS =
  /^(?:katex|katex-[a-z-]+|mord|mop|mbin|mrel|mopen|mclose|mpunct|minner|mspace|mtight|mfrac|msupsub|vlist|vlist-[a-z0-9]+|pstrut|reset-size\d+|size\d+|frac-line|nulldelimiter|delimsizing|delimsizinginner|delimcenter|op-symbol|small-op|large-op|op-limits|accent|accent-body|accent-full|accentunder|(?:over|under)line(?:-line)?|sqrt|root|hide-tail|svg-align|stretchy|mathnormal|mathit|mathbf|mathrm|mathsf|mathtt|mathcal|mathbb|mathscr|mathfrak|math(?:bold(?:frak|sf)|itsf|sfit)|mainrm|boldsymbol|amsrm|textrm|textbf|textit|texttt|textsf|textmd|textup|text|text(?:bb|bold(?:frak|sf)|frak|itsf|scr)|mult|enclosing|arraycolsep|col-align-[lcr]|mtable|mtr-glue|mml-eqn-num|vertical-separator|newline|allowbreak|nobreak|clap|llap|rlap|cancel-pad|cancel-lap|fbox|boxpad|fcolorbox|colorbox|eqn-num|fleqn|leqno|delim-size\d|halfarrow-[a-z]+|brace-[a-z]+|x-arrow|x-arrow-pad|cd-(?:arrow-pad|label-left|label-right|vert-arrow)|angl|anglpad|reflectbox|mover|munder|displaystyle|bin|rel|open|close|punct|inner)$/;

/** KaTeX가 붙이는 배치용 style: height·top·margin 등 길이 값만 */
const KATEX_STYLE =
  /^(?:\s*(?:height|depth|top|bottom|vertical-align|margin-right|margin-left|margin-top|padding-left|padding-right|min-width|width|border-bottom-width|border-top-width|border-right-width|border-left-width|left|right|position|line-height|font-size|max-width)\s*:\s*-?[0-9.]*(?:em|px|%)?\s*;?)+$/;

/** Shiki 두 테마 색 변수(--shiki-dark:#abc;--shiki-light:#def)와 글꼴 모양만 */
const SHIKI_STYLE =
  /^(?:\s*(?:--shiki-(?:dark|light)(?:-font-style|-font-weight|-text-decoration)?\s*:\s*(?:#[0-9a-fA-F]{3,8}|inherit|italic|bold|normal|underline|none)|--shiki-(?:dark|light)-bg\s*:\s*#[0-9a-fA-F]{3,8})\s*;?)+$/;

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

/** 슬러그 id는 렌더링마다 정한 접두사(md-…)로만 시작한다. 페이지의 다른 id와 겹치지 않는다. */
const MD_ID = /^md-[a-z0-9-]+-[\p{L}\p{N}_-]*$/u;

const base = defaultSchema.attributes ?? {};

type Definitions = NonNullable<Options["attributes"]>[string];

/** 기본 스키마의 className 규칙(문자열·[이름, 값…] 모두)을 빼고 우리 규칙으로 바꾼다. */
function withoutClassName(list: Definitions | undefined): Definitions {
  return (list ?? []).filter((attr) => (typeof attr === "string" ? attr : attr[0]) !== "className");
}

export const sanitizeSchema: Options = {
  ...defaultSchema,
  // 접두사는 rehype-slug가 이미 붙였으므로(md-…) 다시 붙이지 않는다. 대신 id 모양을 위 정규식으로 묶는다.
  clobberPrefix: "",
  clobber: [],
  tagNames: [
    // input(체크박스)과 img는 뺀다. 바깥 이미지는 오프라인에서 깨지고 추적에 쓰일 수 있다.
    ...(defaultSchema.tagNames ?? []).filter((tag) => tag !== "input" && tag !== "img"),
    "figure",
    "figcaption",
    "svg",
    "path",
    "line",
    ...MATHML_TAGS,
  ],
  protocols: { href: ["http", "https", "mailto"], src: [], cite: ["http", "https"] },
  attributes: {
    ...base,
    "*": [...(base["*"] ?? []).filter((attr) => attr !== "id"), ["ariaHidden", "true"]],
    a: [...withoutClassName(base.a), ["className", "headingAnchor"]],
    h1: [["id", MD_ID]],
    h2: [["id", MD_ID]],
    h3: [["id", MD_ID]],
    h4: [["id", MD_ID]],
    h5: [["id", MD_ID]],
    h6: [["id", MD_ID]],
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
    ...Object.fromEntries(
      MATHML_TAGS.filter((tag) => tag !== "math" && tag !== "annotation").map((tag) => [
        tag,
        MATHML_ATTRS,
      ]),
    ),
  },
};
