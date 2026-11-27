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

export type RenderOptions = {
  /** 제목 id 접두사. 한 페이지에 여러 문서를 그릴 때 id가 겹치지 않게 문서마다 다르게 준다(영문 소문자·숫자·하이픈). */
  idPrefix: string;
  /** 문서 안 ##를 페이지 구조에 맞춰 내릴 단계 수 */
  headingOffset?: number;
};

const ID_PREFIX = /^[a-z0-9-]+$/;

/**
 * 마크다운 → hast 파이프라인.
 * remark-parse → remark-gfm(표·취소선) → remark-cjk-friendly(한국어 옆 강조) → remark-math → remark-rehype
 * → rehype-katex(HTML+MathML) → rehype-pretty-code(Shiki) → 언어 이름표 → rehype-slug + rehype-autolink-headings
 * → rehype-sanitize → rehype-react(React 요소)
 */
function processor({ idPrefix, headingOffset = 0 }: RenderOptions) {
  if (!ID_PREFIX.test(idPrefix)) throw new Error(`잘못된 idPrefix: ${idPrefix}`);
  return (
    unified()
      .use(remarkParse)
      .use(remarkGfm)
      .use(remarkCjkFriendly)
      .use(remarkMath)
      // 원문 속 HTML은 그대로 옮기지 않고 버린다(allowDangerousHtml 꺼짐).
      .use(remarkRehype)
      .use(rehypeShiftHeadings, { offset: headingOffset })
      // trust 꺼짐(기본): \href·\htmlClass 같은 명령은 그리지 않는다. 틀린 수식은 오류 대신 빨간 원문으로 보인다.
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

type Processor = ReturnType<typeof processor>;

// 같은 원문은 다시 강조하지 않도록 변환 결과(hast)를 프로세스 안에 기억한다. 오래된 것부터 버린다.
const CACHE_LIMIT = 500;
const cache = new Map<string, Root>();

async function toHast(proc: Processor, source: string, key: string): Promise<Root> {
  const hit = cache.get(key);
  if (hit) return hit;
  const tree = await proc.run(proc.parse(source));
  cache.set(key, tree);
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  return tree;
}

/** 마크다운을 안전하게 거른 React 요소로 바꾼다. 서버(서버 컴포넌트·서버 액션)에서만 부른다. */
export async function renderMarkdown(source: string, options: RenderOptions): Promise<ReactNode> {
  const proc = processor(options);
  const key = JSON.stringify([options.idPrefix, options.headingOffset ?? 0, source]);
  const tree = await toHast(proc, source, key);
  return proc.stringify(tree);
}

/** 테스트·확인용: 같은 파이프라인의 hast 결과 */
export async function renderMarkdownTree(source: string, options: RenderOptions): Promise<Root> {
  const proc = processor(options);
  return proc.run(proc.parse(source));
}
