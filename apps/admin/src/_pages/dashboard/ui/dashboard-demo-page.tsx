// 정적 데모(브라우저 데모)에서 쓰는 대시보드 화면입니다. 서버가 없으므로 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Loading } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { DashboardBody } from "./dashboard-page";

// 컴포넌트 밖에 두어 다시 그려져도 같은 함수가 쓰이게 합니다(새 함수가 되면 DemoAsync가 계속 다시 부릅니다).
const load = () => DashboardBody();

export function DashboardDemoPage() {
  return (
    // load가 끝날 때까지 "불러오는 중"을 보여 줍니다.
    <Suspense fallback={<Loading />}>
      <DemoAsync load={load} fallback={<Loading />} />
    </Suspense>
  );
}
