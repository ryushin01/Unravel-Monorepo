// 백오피스 화면들이 같이 쓰는 뼈대 조각입니다(제목 영역, 구역, 카드, 큰 문장, 폭을 잡는 틀, 불러오는 중).
import { cx } from "@unravel/ui";
import type { ReactNode } from "react";
import { splitWords } from "../lib";
import styles from "./page.module.scss";

// 화면 위 제목 영역입니다: 고정폭 대문자 장 표시(kicker), 큰 제목, 회색 소개. 노치 메뉴 아래에 여백을 두고 가운데 정렬합니다.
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
      {/* 화면마다 h1은 하나입니다. */}
      <h1 className={styles.title}>{title}</h1>
      {/* 값이 있을 때만 그립니다. */}
      {lead ? <p className={styles.lead}>{lead}</p> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}

// 소제목이 붙은 구역입니다. id로 제목과 구역을 이어(aria-labelledby) "이름 있는 영역"이 되게 합니다.
export function Section({
  id,
  title,
  actions,
  children,
}: {
  id: string;
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-title`} className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 id={`${id}-title`} className={styles.sectionTitle}>
          {title}
        </h2>
        {/* 제목 오른쪽에 둘 링크·버튼이 있을 때만 그립니다. */}
        {actions ? <div className={styles.sectionActions}>{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

// 연회색 둥근 카드입니다. cx는 클래스 이름을 이어 붙이고, 값이 없는 것은 빼 줍니다.
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx(styles.card, className)}>{children}</div>;
}

// 큰 문장입니다. 회색 큰 글자가 화면에 들어오면 낱말마다 검게 차오릅니다.
// 스크롤 연동 애니메이션을 지원하지 않는 브라우저에서는 처음부터 검게 보입니다.
export function Statement({ text, by }: { text: string; by: string }) {
  return (
    <section className={styles.statement} aria-label="한 줄 요약">
      <p className={styles.statementText}>
        {/* 낱말마다 <span>으로 나눠 CSS가 하나씩 색을 채우게 합니다. 화면 읽기 프로그램에는 한 문장으로 읽힙니다. */}
        {splitWords(text).map(({ word, at }) => (
          // key는 낱말의 시작 위치입니다. 같은 낱말이 두 번 나와도 겹치지 않습니다.
          <span key={at} className={styles.statementWord}>
            {word}{" "}
          </span>
        ))}
      </p>
      <p className={styles.statementBy}>{by}</p>
    </section>
  );
}

// 본문의 폭을 잡는 틀입니다.
export function Container({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={wide ? styles.wide : styles.container}>{children}</div>;
}

// 불러오는 중 표시입니다. role="status"라 화면 읽기 프로그램이 읽어 줍니다.
export function Loading({ label = "불러오는 중" }: { label?: string }) {
  return (
    <p className={styles.loading} role="status">
      {label}…
    </p>
  );
}
