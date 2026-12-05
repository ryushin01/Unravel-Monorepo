"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { AttemptBody } from "./attempt-page";

// 정적 데모(브라우저 데모) 화면. 주소 /tests/<attemptId>/에서 id를 읽어 서버 화면과 같은 본문을 그린다.
const load = ({ segments }: DemoRoute) =>
  AttemptBody({ params: Promise.resolve({ attemptId: segments[1] ?? "" }) });

export function AttemptDemoPage() {
  return (
    <Container wide>
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
