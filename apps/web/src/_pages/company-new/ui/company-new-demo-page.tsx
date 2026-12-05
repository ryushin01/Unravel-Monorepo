"use client";

import Link from "next/link";
import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { CompanyNewBody } from "./company-new-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => CompanyNewBody();

export function CompanyNewDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="CONSOLE · NEW"
        title="새 코딩 테스트"
        lead={<Link href="/company">목록으로</Link>}
      />
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
