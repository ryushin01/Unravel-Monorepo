// 정적 데모에서 쓰는 기업 콘솔 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { CompanyBody } from "./company-page";

// 주소에서 읽을 값이 없는 화면이라 본문 함수를 그대로 부릅니다.
const load = () => CompanyBody();

export function CompanyDemoPage() {
  return (
    <Container>
      {/* load가 끝날 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
