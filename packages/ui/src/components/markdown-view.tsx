// 서버에서 마크다운 파이프라인(@unravel/markdown)이 만든 React 요소를 본문 모양(글자 크기, 줄 간격, 표·코드 모양)으로 감싸는 컴포넌트입니다.
// 이 컴포넌트는 마크다운을 해석하지 않습니다. 그래서 브라우저 번들에 unified·Shiki·KaTeX가 들어가지 않습니다.
import type { ReactNode } from "react";
// KaTeX의 글꼴과 CSS는 패키지에서 가져와 빌드 결과에 함께 묶습니다. CDN을 쓰지 않아 오프라인에서도 수식이 보입니다.
import "katex/dist/katex.min.css";
import { cx } from "../lib/cx";
import styles from "./markdown-view.module.scss";

export function MarkdownView({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.prose, className)}>{children}</div>;
}
