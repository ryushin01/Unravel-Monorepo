"use client";

import { LogoMark } from "@unravel/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin-header.module.scss";

const links = [
  { href: "/problems", label: "문제" },
  { href: "/users", label: "사용자" },
  { href: "/submissions", label: "제출" },
];

/** 지금 화면의 링크에 aria-current="page"를 달고, 아래에 붉은 점을 띄운다. */
export function NavLinks() {
  return <LinkList pathname={usePathname()} />;
}

/** 주소를 받아 링크 목록을 그린다. 주소를 아직 모르면(null) 현재 표시 없이 그린다. */
export function LinkList({ pathname }: { pathname: string | null }) {
  const current = (href: string) =>
    pathname !== null &&
    (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <ul className={styles.list}>
      <li>
        <Link
          href="/"
          className={`${styles.link} ${styles.home}`}
          aria-current={current("/") ? "page" : undefined}
        >
          <LogoMark size={13} tone="dark" />
          <span className={styles.homeLabel}>대시보드</span>
        </Link>
      </li>
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className={styles.link}
            aria-current={current(link.href) ? "page" : undefined}
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
