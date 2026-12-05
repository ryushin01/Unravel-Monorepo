import { Logo } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./header.module.scss";
import { UserArea } from "./user-area";
export function SiteHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.home}>
        <Logo />
      </Link>
      <nav aria-label="주요 메뉴" className={styles.nav}>
        <Link href="/problems" className={styles.link}>
          문제
        </Link>
        <Link href="/tests" className={styles.link}>
          코딩 테스트 응시
        </Link>
        <Suspense fallback={<span className={styles.who}>…</span>}>
          <UserArea />
        </Suspense>
      </nav>
    </header>
  );
}
