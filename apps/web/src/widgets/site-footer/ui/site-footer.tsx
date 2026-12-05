import Link from "next/link";
import styles from "./footer.module.scss";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <p>UNRAVEL © 2026 · 알고리즘 학습과 코딩 테스트</p>
      <p>
        문제·해설은 Unravel이 직접 만든 원본입니다.{" "}
        <a href="https://github.com/ryushin01/Unravel-Monorepo">소스 코드</a> ·{" "}
        <Link href="/intro">인트로</Link>
      </p>
    </footer>
  );
}
