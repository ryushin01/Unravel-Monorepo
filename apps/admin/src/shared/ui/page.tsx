import type { ReactNode } from "react";
import styles from "./page.module.scss";

/**
 * 화면 위 제목 영역(레퍼런스의 큰 문장 구역): 고정폭 대문자 장 표시(kicker), 큰 산세리프 제목, 회색 소개.
 * 노치 메뉴 아래에 여백을 두고 가운데 정렬한다.
 */
export function PageHeader({
  kicker,
  title,
  lead,
  actions,
}: {
  kicker: string;
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.header}>
      <p className={styles.kicker}>{kicker}</p>
      <h1 className={styles.title}>{title}</h1>
      {lead ? <p className={styles.lead}>{lead}</p> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </header>
  );
}

/** 고정폭 굵은 대문자 소제목이 붙은 구역(레퍼런스 u-kicker work__k) */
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
        {actions ? <div className={styles.sectionActions}>{actions}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** 연회색 둥근 카드(레퍼런스 u-card). hover면 살짝 떠오른다. */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[styles.card, className].filter(Boolean).join(" ")}>{children}</div>;
}

/**
 * 큰 문장(레퍼런스 brk): 회색 큰 글자가 화면에 들어오면 낱말마다 검게 차오른다.
 * 스크롤 연동 애니메이션을 지원하지 않는 브라우저는 처음부터 검게 보인다.
 */
export function Statement({ text, by }: { text: string; by: string }) {
  let offset = 0;
  const words = text.split(" ").map((word) => {
    const item = { word, at: offset };
    offset += word.length + 1;
    return item;
  });
  return (
    <section className={styles.statement} aria-label="한 줄 요약">
      <p className={styles.statementText}>
        {words.map(({ word, at }) => (
          <span key={at} className={styles.statementWord}>
            {word}{" "}
          </span>
        ))}
      </p>
      <p className={styles.statementBy}>{by}</p>
    </section>
  );
}

export function Container({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  return <div className={wide ? styles.wide : styles.container}>{children}</div>;
}

export function Loading({ label = "불러오는 중" }: { label?: string }) {
  return (
    <p className={styles.loading} role="status">
      {label}…
    </p>
  );
}
