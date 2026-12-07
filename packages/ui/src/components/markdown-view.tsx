import type { ReactNode } from "react";
// KaTeX 글꼴·CSS는 패키지에서 빌드 결과로 함께 묶여 같은 주소에서 내려온다(CDN 없음, 오프라인에서도 보임).
import "katex/dist/katex.min.css";
import { cx } from "../lib/cx";
import styles from "./markdown-view.module.scss";

/**
 * 서버에서 마크다운 파이프라인(@unravel/markdown)이 만든 React 요소를 본문 모양으로 감싼다.
 * 이 컴포넌트는 마크다운을 해석하지 않으므로 클라이언트 번들에 unified·Shiki·KaTeX가 들어가지 않는다.
 */
export function MarkdownView({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.prose, className)}>{children}</div>;
}
