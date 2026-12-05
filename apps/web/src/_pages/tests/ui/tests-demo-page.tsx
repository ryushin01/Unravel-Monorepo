"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { TestsBody } from "./tests-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = ({ search }: DemoRoute) => TestsBody({ searchParams: Promise.resolve(search) });

export function TestsDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="ASSESSMENT"
        title="코딩 테스트 응시"
        lead="기업에서 받은 초대 코드로 코딩 테스트를 시작합니다."
      />
      <Suspense>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
