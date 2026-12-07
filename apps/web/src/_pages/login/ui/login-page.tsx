// 로그인 화면(/login)입니다. 이메일 로그인 폼과, 데모일 때는 "둘러보기" 버튼을 보여 줍니다.
import { Panel } from "@unravel/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoEntry, LoginForm } from "@/features/auth";
import { adminUrl, isDemo } from "@/shared/config";
import { type SearchParams, stringParam } from "@/shared/lib";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./login.module.scss";

export const loginMetadata: Metadata = { title: "로그인" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function LoginBody({ searchParams }: { searchParams: SearchParams }) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 주소의 ? 뒤 값은 Promise로 옵니다.
  const params = await searchParams;
  // 로그인 뒤 돌아갈 주소입니다. stringParam은 값이 여러 개로 와도 글자 하나만 꺼냅니다.
  const next = stringParam(params, "next");
  // 주소로 전달된 오류 문구입니다. 누군가 아주 긴 글을 붙여 보낼 수 있어 200자에서 자릅니다.
  const error = stringParam(params, "error")?.slice(0, 200) ?? null;
  return (
    <div className={styles.grid}>
      <Panel title="이메일로 로그인" id="login">
        {/* 오류가 있을 때만 그립니다. role="alert"는 화면 읽기 프로그램이 바로 읽어 주는 긴급 알림입니다. */}
        {error ? (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        ) : null}
        <LoginForm next={next} />
        {/* 개발할 때만 시드 계정을 알려 줍니다. 공개 데모에서는 아래 "둘러보기"를 쓰므로 숨깁니다. */}
        {!isDemo ? (
          <p className={styles.hint}>
            개발 시드 계정: learner@unravel.dev · hiring@byeolbit.example / 비밀번호 unravel1234
          </p>
        ) : null}
      </Panel>
      {/* 데모 모드에서만 계정 없이 들어가는 버튼을 보여 줍니다. */}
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

// Next.js가 이 주소에서 그리는 화면입니다.
export function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ENTRY"
        title="들어가기"
        lead="학습자는 문제를 풀고 기록을 남기고, 기업 담당자는 코딩 테스트를 엽니다."
      />
      {/* 주소의 값을 읽는 본문은 요청 시점에 정해지므로 Suspense 안에 둡니다. */}
      <Suspense>
        <LoginBody searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
