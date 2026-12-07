// 정적 데모에서 쓰는 문제 관리 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { ProblemsBody } from "./problems-page";

// 주소에서 읽을 값이 없는 화면이라 본문 함수를 그대로 부릅니다.
const load = () => ProblemsBody();

export function ProblemsDemoPage() {
  return (
    <Container>
      {/* 제목 영역과 "새 문제" 링크는 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="Operations · Knots"
        title="문제 관리"
        lead="문제와 단계별 해설, 모범 답안 해설을 만들고 고칩니다. 모든 문제는 직접 만든 원본만 올립니다."
        actions={
          <Link href="/problems/new" className={buttonClass({ variant: "primary" })}>
            새 문제
          </Link>
        }
      />
      {/* 목록을 읽는 동안 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
