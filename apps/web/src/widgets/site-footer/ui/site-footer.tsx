// 모든 화면 아래에 들어가는 꼬리말입니다. 상태가 없는 서버 컴포넌트입니다.
import Link from "next/link";
import styles from "./footer.module.scss";

export function SiteFooter() {
  return (
    // <footer>는 "이 페이지의 꼬리말"이라는 뜻을 가진 요소라서 화면 읽기 프로그램이 영역으로 알려 줍니다.
    <footer className={styles.footer}>
      <p>UNRAVEL © 2026 · 알고리즘 학습과 코딩 테스트</p>
      <p>
        {/* {" "}는 줄바꿈 때문에 사라지는 띄어쓰기를 일부러 넣는 방법입니다. */}
        {/* 다른 사이트로 가는 링크는 <a>, 사이트 안에서 옮겨 가는 링크는 <Link>를 씁니다(<Link>는 새로 고침 없이 화면만 바꿉니다). */}
        문제·해설은 Unravel이 직접 만든 원본입니다.{" "}
        <a href="https://github.com/ryushin01/Unravel-Monorepo">소스 코드</a> ·{" "}
        <Link href="/intro">인트로</Link>
      </p>
    </footer>
  );
}
