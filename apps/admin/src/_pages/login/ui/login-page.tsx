// 백오피스 로그인 화면입니다. 운영자 로그인 폼과, 데모일 때는 "운영자로 둘러보기" 버튼을 보여 줍니다.
import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoAdminButton, LoginForm } from "@/features/auth";
import { isDemo } from "@/shared/config";
import { SkyHero } from "@/widgets/sky-hero";
import styles from "./login.module.scss";
import { Notice } from "./login-notice";

export const loginMetadata: Metadata = { title: "로그인" };

// 주소의 ? 뒤 값의 타입입니다.
type Search = Promise<Record<string, string | string[] | undefined>>;

// 이 화면 자체는 데이터를 기다리지 않습니다. 기다리는 부분(Notice)만 Suspense 안에 둡니다.
export function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <SkyHero
      // tall은 하늘 배경을 화면 높이만큼 크게 그립니다.
      tall
      title="백오피스"
      line="문제와 단계별 해설을 만들고, 사용자와 제출 기록을 살핍니다."
      sub="운영자 계정으로 들어가세요."
    >
      <div className={styles.cards}>
        {/* 영역마다 제목(h2)을 두고 aria-labelledby로 이어 줍니다. */}
        <section aria-labelledby="login-title" className={styles.card}>
          <h2 id="login-title" className={styles.cardTitle}>
            운영자 로그인
          </h2>
          <LoginForm />
          {/* 개발할 때만 시드 계정을 알려 줍니다. 공개 데모에서는 숨깁니다. */}
          {!isDemo ? (
            <p className={styles.hint}>개발 시드 계정: ops@unravel.dev / unravel1234</p>
          ) : null}
        </section>
        {/* 데모 모드에서만 계정 없이 들어가는 버튼을 보여 줍니다. */}
        {isDemo ? (
          <section aria-labelledby="demo-title" className={styles.card}>
            <h2 id="demo-title" className={styles.cardTitle}>
              둘러보기
            </h2>
            <p className={styles.lead}>계정 없이 데모 운영자 계정으로 들어갑니다.</p>
            <DemoAdminButton />
          </section>
        ) : null}
      </div>
      <div className={styles.notice}>
        {/* 주소의 오류 문구·초기화 완료 안내는 요청 시점에 정해지므로 Suspense 안에 둡니다. */}
        <Suspense>
          <Notice searchParams={searchParams} />
        </Suspense>
      </div>
    </SkyHero>
  );
}
