"use client";

import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { LoginBody } from "./login-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = ({ search }: DemoRoute) => LoginBody({ searchParams: Promise.resolve(search) });

export function LoginDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="ENTRY"
        title="들어가기"
        lead="학습자는 문제를 풀고 기록을 남기고, 기업 담당자는 코딩 테스트를 엽니다."
      />
      <Suspense>
        <DemoAsync load={load} />
      </Suspense>
    </Container>
  );
}
