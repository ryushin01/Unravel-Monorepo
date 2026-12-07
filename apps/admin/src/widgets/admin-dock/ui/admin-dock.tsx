// 아래쪽 가운데에 떠 있는 알약 모양 독입니다(레퍼런스의 낮·밤 전환 자리). 유저 웹 링크와 운영자 이름·로그아웃을 둡니다.
import { Suspense } from "react";
import { webUrl } from "@/shared/config";
import { Account } from "./account";
import styles from "./admin-dock.module.scss";

export function AdminDock() {
  return (
    // aria-label로 이 탐색 영역의 이름을 정합니다. 위쪽 메뉴와 구별됩니다.
    <nav aria-label="계정과 바로가기" className={styles.dock}>
      <ul className={styles.list}>
        <li>
          {/* 유저 웹은 다른 사이트라서 <a>를 씁니다. */}
          <a href={webUrl} className={styles.item}>
            유저 웹
            {/* 화살표 아이콘은 꾸밈이라 숨깁니다. stroke="currentColor"는 글자 색을 그대로 따라갑니다. */}
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" focusable="false">
              <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </li>
        {/* 계정 영역은 쿠키를 읽어야 해서 요청 시점에 그려집니다. 그동안 독의 나머지는 먼저 보입니다. */}
        <Suspense>
          <Account />
        </Suspense>
      </ul>
    </nav>
  );
}
