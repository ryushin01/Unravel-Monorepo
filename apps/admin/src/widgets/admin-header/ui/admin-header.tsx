import { Suspense } from "react";
import styles from "./admin-header.module.scss";
import { LinkList, NavLinks } from "./nav-links";

/**
 * 위쪽 가운데에 매달린 노치 메뉴(레퍼런스의 상단 탭). 얇은 띠에서 사다리꼴 탭이 내려오고,
 * 지금 화면 아래에 붉은 점이 빛난다. 계정·유저 웹 링크는 아래쪽 독(AdminDock)에 둔다.
 */
export function AdminHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.strip} aria-hidden="true" />
      <div className={styles.notch}>
        <svg
          className={styles.wingLeft}
          viewBox="0 0 48 56"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M0 0H48V56H42C38 56 36 53 33 47L18 11C15 4 10 0 3 0Z" />
        </svg>
        <nav aria-label="백오피스 메뉴" className={styles.nav}>
          <Suspense fallback={<LinkList pathname={null} />}>
            <NavLinks />
          </Suspense>
        </nav>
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
