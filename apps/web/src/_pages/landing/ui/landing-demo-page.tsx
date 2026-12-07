// 정적 데모에서 쓰는 첫 화면입니다. 서버 화면 함수(LandingPage)를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Loading } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { LandingPage } from "./landing-page";

// 첫 화면은 본문과 틀이 한 함수에 있어 LandingPage를 그대로 부릅니다.
const load = () => LandingPage();

export function LandingDemoPage() {
  return (
    // Suspense는 "안쪽이 준비될 때까지 기다리는 경계"입니다. DemoAsync가 주소를 읽는 훅을 쓰기 때문에 감싸 둡니다.
    <Suspense>
      <DemoAsync load={load} fallback={<Loading />} />
    </Suspense>
  );
}
