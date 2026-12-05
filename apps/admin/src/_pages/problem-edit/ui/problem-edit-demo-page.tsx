"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { ProblemEditBody, ProblemNewBody } from "./problem-edit-page";

// 정적 데모(브라우저 데모) 화면. 주소 /problems/<id>/에서 id를 읽어 서버 화면과 같은 본문을 그린다.
const loadEdit = ({ segments }: DemoRoute) =>
  ProblemEditBody({ params: Promise.resolve({ id: segments[1] ?? "" }) });
const loadNew = () => ProblemNewBody();

export function ProblemEditDemoPage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <DemoAsync load={loadEdit} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}

export function ProblemNewDemoPage() {
  return (
    <Container>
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
