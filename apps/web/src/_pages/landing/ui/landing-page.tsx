import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { getCatalog } from "@/entities/problem/index.server";
import { DemoEntry } from "@/features/auth";
import { adminUrl, isDemo } from "@/shared/config";
import { DataNotice } from "@/shared/ui/index.server";
import { HorizonJourney } from "./horizon-journey";
import styles from "./landing.module.scss";

export async function LandingPage() {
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
