// 마크다운을 안전한 React 요소로 바꾸는 파이프라인입니다. unified라는 도구에 작은 플러그인을 차례로 끼워 만듭니다.
import type { Root } from "hast";
import type { ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeReact from "rehype-react";
import rehypeSanitize from "rehype-sanitize";
import rehypeSlug from "rehype-slug";
import remarkCjkFriendly from "remark-cjk-friendly";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { getHighlighter, SHIKI_THEMES } from "./highlighter";
import { anchorContent, rehypeCodeLabel, rehypeShiftHeadings } from "./plugins";
import { sanitizeSchema } from "./schema";

// 그릴 때 주는 값입니다.
export type RenderOptions = {
  // 제목 id 앞에 붙일 글자입니다. 한 페이지에 여러 문서를 그릴 때 id가 겹치지 않게 문서마다 다르게 줍니다(영문 소문자·숫자·하이픈).
  idPrefix: string;
  // 문서 안의 ##를 페이지 구조에 맞춰 몇 단계 낮출지입니다.
  headingOffset?: number;
};

// 접두사로 쓸 수 있는 글자인지 확인하는 정규식입니다.
const ID_PREFIX = /^[a-z0-9-]+$/;

// 파이프라인을 만듭니다. 순서: 마크다운 읽기 → 표·취소선(GFM) → 한국어 옆 강조 보정 → 수식 → HTML 나무로 바꾸기
// → 제목 낮추기 → 수식 그리기(KaTeX) → 코드 색 입히기(Shiki) → 언어 이름표 → 제목 id와 앵커 → 위험한 것 거르기 → React 요소로 바꾸기
function processor({ idPrefix, headingOffset = 0 }: RenderOptions) {
  // 접두사가 이상하면 바로 멈춥니다. id에 이상한 글자가 들어가는 것을 막습니다.
  if (!ID_PREFIX.test(idPrefix)) throw new Error(`잘못된 idPrefix: ${idPrefix}`);
  return (
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkCjkFriendly)
      .use(remarkMath)
      // 원문에 섞인 HTML은 옮기지 않고 버립니다(allowDangerousHtml이 꺼져 있습니다). <script> 같은 것이 여기서 사라집니다.
      .use(remarkRehype)
      .use(rehypeShiftHeadings, { offset: headingOffset })
      // trust를 끕니다(기본값). \href·\htmlClass 같은 위험한 수식 명령은 그리지 않습니다. 틀린 수식은 오류로 멈추지 않고 빨간 원문으로 보입니다.
      .use(rehypeKatex, {
        output: "htmlAndMathml",
        throwOnError: false,
        trust: false,
        strict: "ignore",
      })
      .use(rehypePrettyCode, {
        theme: SHIKI_THEMES,
        keepBackground: false,
        defaultLang: { block: "plaintext" },
        getHighlighter: () => getHighlighter(),
      })
      .use(rehypeCodeLabel)
      .use(rehypeSlug, { prefix: `md-${idPrefix}-` })
      .use(rehypeAutolinkHeadings, {
        behavior: "append",
        properties: { className: ["headingAnchor"] },
        content: anchorContent,
      })
      .use(rehypeSanitize, sanitizeSchema)
      .use(rehypeReact, { Fragment, jsx, jsxs })
  );
}

// 위 함수가 돌려주는 값의 타입입니다.
type Processor = ReturnType<typeof processor>;

// 같은 원문을 다시 그릴 때 색 입히기를 되풀이하지 않도록, 변환 결과(hast)를 프로세스 안에 기억합니다. 500개를 넘으면 오래된 것부터 버립니다.
const CACHE_LIMIT = 500;
const cache = new Map<string, Root>();

// 기억해 둔 결과가 있으면 그것을, 없으면 새로 만들어 기억합니다.
async function toHast(proc: Processor, source: string, key: string): Promise<Root> {
  const hit = cache.get(key);
  if (hit) return hit;
  const tree = await proc.run(proc.parse(source));
  cache.set(key, tree);
  // Map은 넣은 순서를 기억합니다. 첫 번째 키가 가장 오래된 것입니다.
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  return tree;
}

// 마크다운을 안전하게 거른 React 요소로 바꿉니다. 서버(서버 컴포넌트·서버 액션)에서만 부릅니다.
export async function renderMarkdown(source: string, options: RenderOptions): Promise<ReactNode> {
  const proc = processor(options);
  // 접두사·제목 단계·원문이 모두 같아야 같은 결과이므로 셋을 묶어 캐시의 이름으로 씁니다.
  const key = JSON.stringify([options.idPrefix, options.headingOffset ?? 0, source]);
  const tree = await toHast(proc, source, key);
  return proc.stringify(tree);
}

// 테스트·확인용입니다. 같은 파이프라인의 중간 결과(hast)를 돌려줍니다.
export async function renderMarkdownTree(source: string, options: RenderOptions): Promise<Root> {
  const proc = processor(options);
  return proc.run(proc.parse(source));
}
