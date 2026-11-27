import { LogoMark } from "@unravel/ui";
import Link from "next/link";
import { webUrl } from "@/shared/config";
import styles from "./admin-footer.module.scss";

const columns = [
  {
    title: "바로가기",
    links: [
      { href: "/", label: "대시보드" },
      { href: "/problems", label: "문제 관리" },
      { href: "/users", label: "사용자" },
      { href: "/submissions", label: "제출 기록" },
    ],
  },
  {
    title: "유저 웹",
    links: [
      { href: webUrl, label: "첫 화면", external: true },
      { href: `${webUrl}/problems`, label: "문제 목록", external: true },
      { href: `${webUrl}/feed.xml`, label: "RSS 피드", external: true },
    ],
  },
  {
    title: "안내",
    links: [
      {
        href: "https://github.com/ryushin01/Unravel-Monorepo",
        label: "GitHub 저장소",
        external: true,
      },
    ],
  },
];

/** 아래쪽 바닥글: 가는 선, 붉은 타일 로고와 이름, 고정폭 대문자 라벨의 링크 묶음(레퍼런스 ft) */
export function AdminFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <span className={styles.tile} aria-hidden="true">
          <LogoMark size={14} />
        </span>
        <p className={styles.name}>
          Unravel 백오피스
          <span className={styles.copy}>© 2026 Unravel</span>
        </p>
      </div>
      {columns.map((column) => (
        <nav key={column.title} aria-label={`바닥글 ${column.title}`} className={styles.column}>
          <p className={styles.label}>{column.title}</p>
          <ul className={styles.links}>
            {column.links.map((link) => (
              <li key={link.href}>
                {"external" in link ? (
                  <a href={link.href}>{link.label}</a>
                ) : (
                  <Link href={link.href}>{link.label}</Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      ))}
    </footer>
  );
}
