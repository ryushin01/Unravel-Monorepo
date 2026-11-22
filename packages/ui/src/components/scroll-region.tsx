import type { ReactNode } from "react";

/**
 * 가로·세로로 스크롤되는 영역(긴 코드, 넓은 표). 키보드로도 스크롤할 수 있게 초점을 받고,
 * 이름으로 무엇을 담았는지 알린다(WCAG 2.1.1, axe scrollable-region-focusable).
 */
export function ScrollRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: 스크롤 영역은 키보드로 읽을 수 있어야 한다.
    <section tabIndex={0} aria-label={label} className={className}>
      {children}
    </section>
  );
}
