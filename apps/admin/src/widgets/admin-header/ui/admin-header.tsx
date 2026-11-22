import { Logo } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/features/auth";
import { getSession } from "@/shared/api/index.server";
import { webUrl } from "@/shared/config";
import styles from "./admin-header.module.scss";

async function Account() {
  const user = await getSession();
  if (user?.role !== "admin") return null;
  return (
    <div className={styles.account}>
      <span className={styles.who}>{user.name}</span>
      <LogoutButton />
    </div>
  );
}

export function AdminHeader() {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.home}>
        <Logo suffix="BACKOFFICE" />
      </Link>
      <nav aria-label="백오피스 메뉴" className={styles.nav}>
        <Link href="/" className={styles.link}>
          대시보드
        </Link>
        <Link href="/problems" className={styles.link}>
          문제
        </Link>
        <Link href="/users" className={styles.link}>
          사용자
        </Link>
        <Link href="/submissions" className={styles.link}>
          제출
        </Link>
        <a href={webUrl} className={styles.link}>
          유저 웹
        </a>
        <Suspense>
          <Account />
        </Suspense>
      </nav>
    </header>
  );
}
