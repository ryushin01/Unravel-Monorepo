import type { SessionUser } from "@unravel/domain";
import { LogoutButton } from "@/features/auth";
import styles from "./admin-dock.module.scss";

/** 로그인한 운영자 이름과 로그아웃. 운영자가 아니면 그리지 않는다. */
export function AccountItem({ user }: { user: SessionUser | null }) {
  if (user?.role !== "admin") return null;
  return (
    <li className={styles.account}>
      <span className={styles.who}>{user.name}</span>
      <LogoutButton />
    </li>
  );
}
