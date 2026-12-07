// 노치 메뉴의 링크 목록입니다. 지금 주소를 읽어야 하므로(usePathname) 클라이언트 컴포넌트입니다.
"use client";

import { LogoMark } from "@unravel/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./admin-header.module.scss";

// 메뉴 항목입니다. 대시보드(/)는 로고와 함께 따로 그립니다.
const links = [
  { href: "/problems", label: "문제" },
  { href: "/users", label: "사용자" },
  { href: "/submissions", label: "제출" },
];

// 지금 주소를 읽어 목록에 넘깁니다. 지금 화면의 링크에 aria-current="page"가 붙고, 아래에 붉은 점이 뜹니다.
export function NavLinks() {
  return <LinkList pathname={usePathname()} />;
}

// 주소를 받아 링크 목록을 그립니다. 주소를 아직 모르면(null) 현재 표시 없이 그립니다.
export function LinkList({ pathname }: { pathname: string | null }) {
  // 이 링크가 지금 화면인지 알려 주는 함수입니다. /는 정확히 같을 때만, 나머지는 하위 주소(/problems/123)도 포함합니다.
  const current = (href: string) =>
    pathname !== null &&
    (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <ul className={styles.list}>
      <li>
        <Link
          href="/"
          className={`${styles.link} ${styles.home}`}
          // aria-current="page"는 "지금 보고 있는 페이지의 링크"라는 표시입니다. undefined를 주면 속성이 붙지 않습니다.
          aria-current={current("/") ? "page" : undefined}
        >
          {/* 좁은 화면에서는 로고만, 넓은 화면에서는 글자도 보여 줍니다. */}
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
