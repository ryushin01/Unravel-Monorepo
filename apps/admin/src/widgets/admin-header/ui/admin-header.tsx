// 위쪽 가운데에 매달린 노치 메뉴입니다(레퍼런스의 상단 탭). 얇은 띠에서 사다리꼴 탭이 내려오고, 지금 화면 아래에 붉은 점이 빛납니다.
// 계정·유저 웹 링크는 아래쪽 독(AdminDock)에 둡니다.
import { Suspense } from "react";
import styles from "./admin-header.module.scss";
import { LinkList, NavLinks } from "./nav-links";

export function AdminHeader() {
  return (
    <header className={styles.header}>
      {/* 맨 위의 얇은 띠입니다. 꾸밈이라 숨깁니다. */}
      <div className={styles.strip} aria-hidden="true" />
      <div className={styles.notch}>
        {/* 탭의 왼쪽 날개(곡선)입니다. preserveAspectRatio="none"은 CSS가 정한 크기에 맞춰 늘립니다. */}
        <svg
          className={styles.wingLeft}
          viewBox="0 0 48 56"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 0H48V56H42C38 56 36 53 33 47L18 11C15 4 10 0 3 0Z" />
        </svg>
        {/* 메뉴입니다. 지금 주소는 브라우저에서 알 수 있어(usePathname), 그 전에는 "현재 표시 없는" 같은 목록을 먼저 보여 줍니다. */}
        <nav aria-label="백오피스 메뉴" className={styles.nav}>
          <Suspense fallback={<LinkList pathname={null} />}>
            <NavLinks />
          </Suspense>
        </nav>
        {/* 오른쪽 날개입니다. 왼쪽과 같은 그림을 CSS로 뒤집어 씁니다. */}
        <svg
          className={styles.wingRight}
          viewBox="0 0 48 56"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 0H48V56H42C38 56 36 53 33 47L18 11C15 4 10 0 3 0Z" />
        </svg>
      </div>
    </header>
  );
}
