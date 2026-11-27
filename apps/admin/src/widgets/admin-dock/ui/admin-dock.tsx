import { Suspense } from "react";
import { LogoutButton } from "@/features/auth";
import { getSession } from "@/shared/api/index.server";
import { webUrl } from "@/shared/config";
import styles from "./admin-dock.module.scss";

async function Account() {
  const user = await getSession();
  if (user?.role !== "admin") return null;
  return (
    <li className={styles.account}>
      <span className={styles.who}>{user.name}</span>
      <LogoutButton />
    </li>
  );
}

/**
 * 아래쪽 가운데에 떠 있는 알약 모양 독(레퍼런스의 낮·밤 전환 자리). 유저 웹으로 가는 링크와
 * 로그인한 운영자 이름·로그아웃을 둔다.
 */
export function AdminDock() {
  return (
    <nav aria-label="계정과 바로가기" className={styles.dock}>
      <ul className={styles.list}>
        <li>
          <a href={webUrl} className={styles.item}>
            유저 웹
            <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true" focusable="false">
              <path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </a>
        </li>
        <Suspense>
          <Account />
        </Suspense>
      </ul>
    </nav>
  );
}
