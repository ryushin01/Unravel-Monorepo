// 정적 데모에서 쓰는 제출 기록 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { SubmissionsBody } from "./submissions-page";

// 주소에서 읽을 값이 없는 화면이라 본문 함수를 그대로 부릅니다.
const load = () => SubmissionsBody();

export function SubmissionsDemoPage() {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="Operations · Log"
        title="제출 기록"
        lead="최근 30일 제출(100건)입니다. 채점은 학습자 브라우저에서 이뤄지므로, 의심스러운 기록은 이 화면에서 다시 채점해 확인합니다."
      />
      {/* 기록을 읽는 동안 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
