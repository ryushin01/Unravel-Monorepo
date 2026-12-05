import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoAdminButton, LoginForm } from "@/features/auth";
import { isDemo } from "@/shared/config";
import { SkyHero } from "@/widgets/sky-hero";
import styles from "./login.module.scss";
import { Notice } from "./login-notice";

export const loginMetadata: Metadata = { title: "로그인" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <SkyHero
      tall
      title="백오피스"
      line="문제와 단계별 해설을 만들고, 사용자와 제출 기록을 살핍니다."
      sub="운영자 계정으로 들어가세요."
    >
      <div className={styles.cards}>
        <section aria-labelledby="login-title" className={styles.card}>
          <h2 id="login-title" className={styles.cardTitle}>
            운영자 로그인
          </h2>
          <LoginForm />
          {!isDemo ? (
            <p className={styles.hint}>개발 시드 계정: ops@unravel.dev / unravel1234</p>
          ) : null}
        </section>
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
        <Suspense>
          <Notice searchParams={searchParams} />
        </Suspense>
      </div>
    </SkyHero>
  );
}
