// 독 안의 계정 항목입니다: 로그인한 운영자 이름과 로그아웃 버튼.
import type { SessionUser } from "@unravel/domain";
import { LogoutButton } from "@/features/auth";
import styles from "./admin-dock.module.scss";

export function AccountItem({ user }: { user: SessionUser | null }) {
  // 운영자가 아니면(로그인하지 않았으면) 아무것도 그리지 않습니다. null을 돌려주면 React는 그리지 않습니다.
  if (user?.role !== "admin") return null;
  return (
    <li className={styles.account}>
      <span className={styles.who}>{user.name}</span>
      <LogoutButton />
    </li>
  );
}
