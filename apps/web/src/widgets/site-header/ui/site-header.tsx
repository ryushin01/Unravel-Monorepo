import { roleLabel } from "@unravel/domain";
import { buttonClass, Logo } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { LogoutButton } from "@/features/auth";
import { getSession } from "@/shared/api/index.server";
import styles from "./header.module.scss";

async function UserArea() {
  const user = await getSession();
  if (!user) {
    return (
      <Link href="/login" className={buttonClass({ size: "small" })}>
        로그인
      </Link>
    );
  }
  return (
    <div className={styles.user}>
      {user.role === "learner" ? (
        <Link href="/me" className={styles.link}>
          내 학습
        </Link>
      ) : null}
      {user.role === "company" ? (
        <Link href="/company" className={styles.link}>
          기업 콘솔
        </Link>
      ) : null}
      <span className={styles.who}>
        {user.name} <span className={styles.role}>{roleLabel[user.role]}</span>
      </span>
      <LogoutButton />
    </div>
  );
}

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
