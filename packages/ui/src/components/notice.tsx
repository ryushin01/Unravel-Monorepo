// 안내와 틀 컴포넌트입니다: 데모 안내 띠, 상태 문구, 패널, 빈 상태, 숫자 요약.
import type { ReactNode } from "react";
import styles from "./notice.module.scss";

// 공개 데모 안내입니다. 무엇이 되고 언제 초기화되는지 알려 줍니다. action 자리에는 초기화 버튼이 들어옵니다.
export function DemoBanner({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    // <aside>에 이름을 붙여 "공개 데모 안내"라는 영역으로 알립니다.
    <aside className={styles.demo} aria-label="공개 데모 안내">
      <span className={styles.tag}>DEMO</span>
      <p className={styles.text}>{children}</p>
      {action ? <div className={styles.action}>{action}</div> : null}
    </aside>
  );
}

// 화면 전환 없이 바뀌는 안내입니다.
// 처음부터 빈 채로 그려 두고 내용만 바꿔야 화면 읽기 프로그램이 읽어 줍니다. 나중에 요소째로 끼워 넣으면 읽지 않는 경우가 많습니다.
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
      // 위험(danger)이면 바로 읽어 주는 role="alert", 아니면 하던 말을 마치고 읽어 주는 role="status"입니다.
      role={tone === "danger" ? "alert" : "status"}
      className={`${styles.status} ${styles[tone]}`}
    >
      {children}
    </div>
  );
}

// 제목이 있는 틀입니다.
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
  // 제목의 단계입니다. 페이지 구조에 맞게 h2나 h3를 고릅니다.
  headingLevel?: 2 | 3;
  id?: string;
}) {
  // 변수에 태그 이름을 담아 <Heading>처럼 쓸 수 있습니다(이름이 대문자로 시작해야 합니다).
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    // 제목과 id가 있을 때만 영역과 제목을 이어 줍니다.
    <section className={styles.panel} aria-labelledby={title && id ? `${id}-title` : undefined}>
      {/* 제목이나 오른쪽 버튼이 있을 때만 머리 부분을 그립니다. */}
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

// 목록이 비었을 때 보여 주는 안내입니다. children에는 다음에 할 일(링크 등)을 넣습니다.
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{title}</p>
      {children ? <div className={styles.emptyBody}>{children}</div> : null}
    </div>
  );
}

// 숫자 하나와 그 이름입니다. <dl> 안에 들어가므로 dt(이름)와 dd(값)로 그립니다.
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

// 숫자 요약 묶음입니다. label은 화면 읽기 프로그램에 알려 줄 묶음 이름입니다.
export function StatList({ children, label }: { children: ReactNode; label: string }) {
  return (
    <dl className={styles.statList} aria-label={label}>
      {children}
    </dl>
  );
}
