// 가로·세로로 스크롤되는 영역입니다(긴 코드, 넓은 표).
import type { ReactNode } from "react";

// 마우스가 없는 사용자도 스크롤할 수 있게 초점을 받게 하고, 이름(label)으로 무엇이 담겼는지 알립니다(WCAG 2.1.1, axe의 scrollable-region-focusable 규칙).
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
    // tabIndex={0}은 Tab으로 이 영역에 멈출 수 있게 합니다. 멈춘 뒤 방향키로 스크롤합니다. 보통은 누를 수 없는 요소에 tabIndex를 주지 않지만, 여기는 예외라 biome-ignore로 이유를 남겼습니다.
    // biome-ignore lint/a11y/noNoninteractiveTabindex: 스크롤 영역은 키보드로 읽을 수 있어야 한다.
    <section tabIndex={0} aria-label={label} className={className}>
      {children}
    </section>
  );
}
