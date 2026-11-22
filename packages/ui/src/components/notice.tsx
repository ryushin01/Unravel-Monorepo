import type { ReactNode } from "react";
import styles from "./notice.module.scss";

/** 공개 데모 안내. 무엇이 되고 언제 초기화되는지 알려 준다. */
export function DemoBanner({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <aside className={styles.demo} aria-label="공개 데모 안내">
      <span className={styles.tag}>DEMO</span>
      <p className={styles.text}>{children}</p>
      {action ? <div className={styles.action}>{action}</div> : null}
    </aside>
  );
}

/**
 * 화면 전환 없이 바뀌는 안내. 처음부터 그려 두고 내용만 바꿔야 화면 읽기 프로그램이 읽는다.
 * tone이 danger이면 role="alert".
 */
export function StatusMessage({
  children,
  tone = "info",
  id,
}: {
  children?: ReactNode;
  tone?: "info" | "ok" | "danger";
  id?: string;
}) {
  return (
    <div
      id={id}
      role={tone === "danger" ? "alert" : "status"}
      className={`${styles.status} ${styles[tone]}`}
    >
      {children}
    </div>
  );
}

export function Panel({
  title,
  children,
  actions,
  headingLevel = 2,
  id,
}: {
  title?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  headingLevel?: 2 | 3;
  id?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className={styles.panel} aria-labelledby={title && id ? `${id}-title` : undefined}>
      {title || actions ? (
        <header className={styles.panelHeader}>
          {title ? (
            <Heading id={id ? `${id}-title` : undefined} className={styles.panelTitle}>
              {title}
            </Heading>
          ) : null}
          {actions ? <div className={styles.panelActions}>{actions}</div> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {children ? <div className={styles.emptyBody}>{children}</div> : null}
    </div>
  );
}

/** 숫자 하나와 이름. 하단 HUD·대시보드 공용 */
export function Stat({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  return (
    <div className={styles.stat}>
      <dt className={styles.statLabel}>{label}</dt>
      <dd className={styles.statValue}>
        {value}
        {unit ? <span className={styles.statUnit}> {unit}</span> : null}
      </dd>
    </div>
  );
}

export function StatList({ children, label }: { children: ReactNode; label: string }) {
  return (
    <dl className={styles.statList} aria-label={label}>
      {children}
    </dl>
  );
}
