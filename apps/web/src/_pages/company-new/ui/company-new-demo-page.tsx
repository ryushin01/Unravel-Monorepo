// 정적 데모에서 쓰는 새 코딩 테스트 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { CompanyNewBody } from "./company-new-page";

// 주소에서 읽을 값이 없는 화면이라 본문 함수를 그대로 부릅니다.
const load = () => CompanyNewBody();

export function CompanyNewDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 데이터를 기다리지 않고 바로 그립니다(서버 화면과 같은 구성). */}
      <PageHeader
        kicker="CONSOLE · NEW"
        title="새 코딩 테스트"
        lead={<Link href="/company">목록으로</Link>}
      />
      {/* 문제 목록을 읽는 동안에는 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
