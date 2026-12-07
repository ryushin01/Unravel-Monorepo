// 정적 데모에서 쓰는 문제 편집·새 문제 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { ProblemEditBody, ProblemNewBody } from "./problem-edit-page";

// 주소 /problems/<id>/ 에서 id를 꺼내 서버 화면과 같은 모양(Promise)으로 넘깁니다.
const loadEdit = ({ segments }: DemoRoute) =>
  ProblemEditBody({ params: Promise.resolve({ id: segments[1] ?? "" }) });
// 새 문제 화면은 주소에서 읽을 값이 없습니다.
const loadNew = () => ProblemNewBody();

export function ProblemEditDemoPage() {
  return (
    <Container>
      {/* load가 끝날 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={loadEdit} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}

export function ProblemNewDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="Operations · New"
        title="새 문제"
        lead={<Link href="/problems">목록으로</Link>}
      />
      <Suspense fallback={<Loading />}>
        <DemoAsync load={loadNew} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
