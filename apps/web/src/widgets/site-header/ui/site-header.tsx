// 모든 화면 위에 들어가는 머리말입니다(로고, 주요 메뉴, 로그인 영역).
import { Logo } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import styles from "./header.module.scss";
import { UserArea } from "./user-area";
// 서버 컴포넌트입니다. 로그인 정보를 읽는 부분만 Suspense 안에 두어, 나머지는 기다리지 않고 바로 보이게 합니다.
export function SiteHeader() {
  return (
    <header className={styles.header}>
      {/* 로고를 누르면 첫 화면으로 갑니다. */}
      <Link href="/" className={styles.home}>
        <Logo />
      </Link>
      {/* <nav>에 aria-label을 붙이면 화면 읽기 프로그램이 "주요 메뉴"라는 이름의 탐색 영역으로 알려 줍니다. */}
      <nav aria-label="주요 메뉴" className={styles.nav}>
        <Link href="/problems" className={styles.link}>
          문제
        </Link>
        <Link href="/tests" className={styles.link}>
          코딩 테스트 응시
        </Link>
        {/* 로그인 정보는 쿠키를 읽어야 알 수 있어 요청마다 달라집니다. 그동안 "…"을 보여 주고, 준비되면 바꿔 끼웁니다. */}
        <Suspense fallback={<span className={styles.who}>…</span>}>
          <UserArea />
        </Suspense>
      </nav>
    </header>
  );
}
