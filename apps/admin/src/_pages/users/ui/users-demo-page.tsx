"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { UsersBody } from "./users-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => UsersBody();

export function UsersDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · People"
        title="사용자"
        lead="학습자·기업 담당자·운영자 계정입니다."
      />
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
