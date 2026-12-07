// 머리말 오른쪽 영역입니다. 로그인하지 않았으면 로그인 링크를, 로그인했으면 역할에 맞는 메뉴와 이름·로그아웃을 보여 줍니다.
import { roleLabel, type SessionUser } from "@unravel/domain";
import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { LogoutButton } from "@/features/auth";
import styles from "./header.module.scss";

// user가 null이면 로그인하지 않은 상태입니다.
export function UserMenu({ user }: { user: SessionUser | null }) {
  // 먼저 "없는 경우"를 처리하고 돌아가면(이른 반환), 아래 코드는 user가 있다고 믿고 쓸 수 있습니다.
  if (!user) {
    return (
      // 링크이지만 버튼처럼 보이게 buttonClass로 같은 모양의 클래스를 붙입니다.
      <Link href="/login" className={buttonClass({ size: "small" })}>
        로그인
      </Link>
    );
  }
  return (
    <div className={styles.user}>
      {/* 학습자에게만 "내 학습"을, 기업 담당자에게만 "기업 콘솔"을 보여 줍니다. */}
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
      {/* 이름 옆에 역할(학습자·기업)을 작은 글자로 붙입니다. roleLabel은 영문 역할 이름을 한국어로 바꾸는 표입니다. */}
      <span className={styles.who}>
        {user.name} <span className={styles.role}>{roleLabel[user.role]}</span>
      </span>
      <LogoutButton />
    </div>
  );
}
