// 백오피스 바닥글입니다: 가는 선, 붉은 타일 로고와 이름, 링크 묶음 세 개.
import { LogoMark } from "@unravel/ui";
import Link from "next/link";
import { webUrl } from "@/shared/config";
import styles from "./admin-footer.module.scss";

// 링크 묶음을 데이터로 적어 두고 아래에서 돌며 그립니다. 다른 사이트로 가는 링크에는 external 표시를 붙입니다.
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

export function AdminFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        {/* 로고는 꾸밈이라 숨깁니다(옆에 이름이 글자로 있습니다). */}
        <span className={styles.tile} aria-hidden="true">
          <LogoMark size={14} />
        </span>
        <p className={styles.name}>
          Unravel 백오피스
          <span className={styles.copy}>© 2026 Unravel</span>
        </p>
      </div>
      {columns.map((column) => (
        // 묶음마다 <nav>로 감싸고 이름을 붙입니다. 화면 읽기 프로그램에서 "바닥글 바로가기" 같은 영역으로 옮겨 갈 수 있습니다.
        <nav key={column.title} aria-label={`바닥글 ${column.title}`} className={styles.column}>
          <p className={styles.label}>{column.title}</p>
          <ul className={styles.links}>
            {column.links.map((link) => (
              <li key={link.href}>
                {/* 다른 사이트는 <a>, 백오피스 안의 화면은 <Link>로 엽니다. "external" in link는 그 표시가 있는지 확인합니다. */}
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
