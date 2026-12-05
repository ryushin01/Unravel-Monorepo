"use client";

import { Suspense } from "react";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { SubmissionsBody } from "./submissions-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => SubmissionsBody();

export function SubmissionsDemoPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · Log"
        title="제출 기록"
        lead="최근 30일 제출(100건)입니다. 채점은 학습자 브라우저에서 이뤄지므로, 의심스러운 기록은 이 화면에서 다시 채점해 확인합니다."
      />
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
