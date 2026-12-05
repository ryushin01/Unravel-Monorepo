"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { ProblemsBody } from "./problems-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = ({ search }: DemoRoute) => ProblemsBody({ searchParams: Promise.resolve(search) });

export function ProblemsDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="ARCHIVE OF KNOTS"
        title="문제"
        lead="모든 문제와 해설은 Unravel이 직접 만든 원본입니다. 코드는 브라우저 안에서만 실행됩니다."
      />
      <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
        <DemoAsync load={load} fallback={<Loading label="문제를 불러오는 중" />} />
      </Suspense>
    </Container>
  );
}
