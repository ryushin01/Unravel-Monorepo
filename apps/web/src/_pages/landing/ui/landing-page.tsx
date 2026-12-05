import { buttonClass } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/entities/problem/index.server";
import { DemoEntry } from "@/features/auth";
import { absoluteUrl, adminUrl, isDemo, siteDescription, siteName } from "@/shared/config";
import { pageAlternates, websiteJsonLd } from "@/shared/lib";
import { JsonLd } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { HorizonJourney } from "./horizon-journey";
import styles from "./landing.module.scss";

export const landingMetadata: Metadata = { alternates: pageAlternates("/") };

export async function LandingPage() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const problems = await getCatalog();
  const submissions = problems.reduce((sum, p) => sum + p.submissionCount, 0);
  const accepted = problems.reduce((sum, p) => sum + p.acceptedCount, 0);

  const finale = isDemo ? (
    <DemoEntry adminUrl={adminUrl} />
  ) : (
    <>
      <Link href="/problems" className={buttonClass({ variant: "primary" })}>
        문제 풀기
      </Link>
      <Link href="/tests" className={buttonClass()}>
        코딩 테스트 응시
      </Link>
      <Link href="/login" className={buttonClass()}>
        로그인
      </Link>
    </>
  );

  return (
    <>
      <JsonLd
        data={websiteJsonLd({
          name: siteName,
          url: absoluteUrl("/"),
          description: siteDescription,
        })}
      />
      <div className={styles.notice}>
        <Suspense>
          <DataNotice />
        </Suspense>
      </div>
      <HorizonJourney
        problemCount={problems.length}
        acceptedRate={submissions ? Math.round((accepted / submissions) * 100) : null}
        finale={finale}
      />
    </>
  );
}
