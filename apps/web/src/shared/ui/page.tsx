// 여러 화면이 같이 쓰는 뼈대 조각입니다(제목 영역, 폭을 잡는 틀, 불러오는 중 표시).
// ReactNode는 "화면에 그릴 수 있는 모든 것"(글자, 요소, null 등)의 타입입니다.
import type { ReactNode } from "react";
import styles from "./page.module.scss";

// 화면 위 제목 영역입니다: 작은 장 표시(kicker), 자간 넓은 제목, 세리프 기울임 소개.
export function PageHeader({
  kicker,
  title,
  lead,
  actions,
}: {
  kicker: string;
  title: string;
  // lead와 actions는 없어도 됩니다(?). 글자뿐 아니라 링크·버튼도 넣을 수 있게 ReactNode로 받습니다.
  lead?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <p className={styles.kicker}>{kicker}</p>
      {/* 화면마다 h1은 하나입니다. 화면 읽기 프로그램 사용자는 h1로 "어느 화면인지"를 압니다. */}
      <h1 className={styles.title}>{title}</h1>
      {/* 값이 있을 때만 그립니다. 조건 ? A : null 은 "없으면 아무것도 그리지 않기"입니다. */}
      {lead ? <p className={styles.lead}>{lead}</p> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}

// 본문의 폭을 잡는 틀입니다. wide를 주면 응시 화면처럼 넓게 씁니다.
export function Container({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={wide ? styles.wide : styles.container}>{children}</div>;
}

// 불러오는 중 표시입니다. role="status"라 화면 읽기 프로그램이 "불러오는 중"이라고 읽어 줍니다.
export function Loading({ label = "불러오는 중" }: { label?: string }) {
  return (
    <p className={styles.loading} role="status">
      {label}…
    </p>
  );
}
