// 정적 데모(브라우저 데모)에서 쓰는 응시 화면입니다. 서버가 없으므로 서버 화면의 본문 함수(AttemptBody)를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { AttemptBody } from "./attempt-page";

// DemoAsync가 넘겨주는 주소 조각에서 id를 꺼냅니다. 주소 /tests/<attemptId>/ 에서 segments[1]이 id입니다.
// 서버 화면은 params를 Promise로 받으므로, 같은 모양이 되게 Promise.resolve로 감쌉니다.
const load = ({ segments }: DemoRoute) =>
  AttemptBody({ params: Promise.resolve({ attemptId: segments[1] ?? "" }) });

export function AttemptDemoPage() {
  return (
    // 응시 화면은 편집기를 넓게 쓰도록 wide 틀을 씁니다.
    <Container wide>
      {/* DemoAsync는 load가 끝날 때까지 fallback(불러오는 중)을 보여 주고, 끝나면 결과 화면으로 바꿉니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
