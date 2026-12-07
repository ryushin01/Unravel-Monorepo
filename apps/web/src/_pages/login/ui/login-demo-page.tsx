// 정적 데모에서 쓰는 로그인 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { LoginBody } from "./login-page";

// 주소 뒤의 ?next=…(로그인 뒤 돌아갈 곳)를 서버 화면과 같은 모양(Promise)으로 넘깁니다.
const load = ({ search }: DemoRoute) => LoginBody({ searchParams: Promise.resolve(search) });

export function LoginDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ENTRY"
        title="들어가기"
        lead="학습자는 문제를 풀고 기록을 남기고, 기업 담당자는 코딩 테스트를 엽니다."
      />
      {/* 폼은 곧바로 뜨므로 "불러오는 중" 표시를 두지 않습니다. */}
      <Suspense>
        <DemoAsync load={load} />
      </Suspense>
    </Container>
  );
}
