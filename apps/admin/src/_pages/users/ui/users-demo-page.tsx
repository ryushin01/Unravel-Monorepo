// 정적 데모에서 쓰는 사용자 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { UsersBody } from "./users-page";

// 주소에서 읽을 값이 없는 화면이라 본문 함수를 그대로 부릅니다.
const load = () => UsersBody();

export function UsersDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="Operations · People"
        title="사용자"
        lead="학습자·기업 담당자·운영자 계정입니다."
      />
      {/* 목록을 읽는 동안 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
