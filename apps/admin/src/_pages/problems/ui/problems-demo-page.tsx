"use client";

import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { ProblemsBody } from "./problems-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => ProblemsBody();

export function ProblemsDemoPage() {
  return (
    <Container>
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
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
