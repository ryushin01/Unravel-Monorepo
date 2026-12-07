// 정적 데모에서 쓰는 문제 목록 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { ProblemsBody } from "./problems-page";

// 주소 뒤의 검색 조건(?q=…&level=…)을 서버 화면과 같은 모양(Promise)으로 넘깁니다.
const load = ({ search }: DemoRoute) => ProblemsBody({ searchParams: Promise.resolve(search) });

export function ProblemsDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ARCHIVE OF KNOTS"
        title="문제"
        lead="모든 문제와 해설은 Unravel이 직접 만든 원본입니다. 코드는 브라우저 안에서만 실행됩니다."
      />
      {/* 목록을 읽는 동안에는 "문제를 불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
        <DemoAsync load={load} fallback={<Loading label="문제를 불러오는 중" />} />
      </Suspense>
    </Container>
  );
}
