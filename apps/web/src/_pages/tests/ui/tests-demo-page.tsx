// 정적 데모에서 쓰는 초대 코드 입력 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { TestsBody } from "./tests-page";

// 주소 뒤의 ?code=…(초대 코드)를 서버 화면과 같은 모양(Promise)으로 넘깁니다.
const load = ({ search }: DemoRoute) => TestsBody({ searchParams: Promise.resolve(search) });

export function TestsDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ASSESSMENT"
        title="코딩 테스트 응시"
        lead="기업에서 받은 초대 코드로 코딩 테스트를 시작합니다."
      />
      {/* 로그인 정보를 읽는 동안 "불러오는 중"을 보여 줍니다. */}
      <Suspense>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
