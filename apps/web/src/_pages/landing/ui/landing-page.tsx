// 첫 화면(/)의 서버 쪽입니다. 공개 문제 수와 정답률을 계산해 여정 화면(HorizonJourney)에 넘깁니다.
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

// 이 화면의 대표 주소(canonical)와 RSS 피드 링크를 머리말에 넣습니다.
export const landingMetadata: Metadata = { alternates: pageAlternates("/") };

// 정적 데모가 이 함수를 브라우저에서 직접 부릅니다.
export async function LandingPage() {
  // 그래서 React Compiler의 자동 메모를 끕니다(컴파일러의 메모 캐시는 컴포넌트로 그릴 때만 동작합니다).
  "use no memo";
  // 공개 문제 목록입니다(캐시된 값).
  const problems = await getCatalog();
  // 모든 문제의 제출 수와 정답 수를 더합니다.
  const submissions = problems.reduce((sum, p) => sum + p.submissionCount, 0);
  const accepted = problems.reduce((sum, p) => sum + p.acceptedCount, 0);

  // 마지막 장에 넣을 버튼들입니다. 데모에서는 "○○로 둘러보기" 버튼을, 아니면 일반 링크를 보여 줍니다.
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
      {/* 검색 엔진이 읽는 구조화 데이터(JSON-LD)입니다. 화면에는 보이지 않습니다. */}
      <JsonLd
        data={websiteJsonLd({
          name: siteName,
          url: absoluteUrl("/"),
          description: siteDescription,
        })}
      />
      {/* 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. 확인하는 동안 화면이 막히지 않게 Suspense로 감쌉니다. */}
      <div className={styles.notice}>
        <Suspense>
          <DataNotice />
        </Suspense>
      </div>
      <HorizonJourney
        problemCount={problems.length}
        // 제출이 한 건도 없으면 0으로 나누지 않도록 null을 넘깁니다.
        acceptedRate={submissions ? Math.round((accepted / submissions) * 100) : null}
        finale={finale}
      />
    </>
  );
}
