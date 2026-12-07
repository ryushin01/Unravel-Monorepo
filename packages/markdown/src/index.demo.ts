// 정적 데모(브라우저 데모) 빌드 전용 진입점입니다(앱 next.config의 resolveAlias가 연결합니다).
// 서버가 없어 같은 파이프라인을 브라우저에서 돌려야 하므로, "server-only" 표시만 빼고 index.ts와 같은 것을 내보냅니다.

export { renderContent } from "./content";
export { LANGUAGE_LABELS } from "./highlighter";
export { fenced, type RenderedProblem, renderProblem } from "./problem";
export { type RenderOptions, renderMarkdown, renderMarkdownTree } from "./render";
