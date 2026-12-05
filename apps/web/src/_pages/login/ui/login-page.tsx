import { Panel } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoEntry, LoginForm } from "@/features/auth";
import { adminUrl, isDemo } from "@/shared/config";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./login.module.scss";

export const loginMetadata: Metadata = { title: "로그인" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function LoginBody({ searchParams }: { searchParams: Search }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const error = typeof params.error === "string" ? params.error.slice(0, 200) : null;
  return (
    <div className={styles.grid}>
      <Panel title="이메일로 로그인" id="login">
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}
        <LoginForm next={next} />
        {!isDemo ? (
          <p className={styles.hint}>
            개발 시드 계정: learner@unravel.dev · hiring@byeolbit.example / 비밀번호 unravel1234
          </p>
        ) : null}
      </Panel>
      {isDemo ? (
        <Panel title="둘러보기" id="demo">
          <p className={styles.lead}>
            계정 없이 미리 만든 데모 계정으로 들어갑니다. 바꾼 내용은 데모 데이터를 초기화하면
            사라집니다.
          </p>
          <DemoEntry adminUrl={adminUrl} next={next} />
        </Panel>
      ) : null}
      <DataNotice />
    </div>
  );
}

export function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <Container>
      <PageHeader
        kicker="ENTRY"
        title="들어가기"
        lead="학습자는 문제를 풀고 기록을 남기고, 기업 담당자는 코딩 테스트를 엽니다."
      />
      <Suspense>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
