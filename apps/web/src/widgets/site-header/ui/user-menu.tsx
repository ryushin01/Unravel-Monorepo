import { roleLabel, type SessionUser } from "@unravel/domain";
import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { LogoutButton } from "@/features/auth";
import styles from "./header.module.scss";

/** 머리말 오른쪽: 로그인 링크 또는 사용자 메뉴 */
export function UserMenu({ user }: { user: SessionUser | null }) {
  if (!user) {
    return (
      <Link href="/login" className={buttonClass({ size: "small" })}>
        로그인
      </Link>
    );
  }
  return (
    <div className={styles.user}>
      {user.role === "learner" ? (
        <Link href="/me" className={styles.link}>
          내 학습
        </Link>
      ) : null}
      {user.role === "company" ? (
        <Link href="/company" className={styles.link}>
          기업 콘솔
        </Link>
      ) : null}
      <span className={styles.who}>
        {user.name} <span className={styles.role}>{roleLabel[user.role]}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
