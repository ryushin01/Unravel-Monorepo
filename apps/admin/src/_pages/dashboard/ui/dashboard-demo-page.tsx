"use client";

import { Suspense } from "react";
import { Loading } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { DashboardBody } from "./dashboard-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => DashboardBody();

export function DashboardDemoPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DemoAsync load={load} fallback={<Loading />} />
    </Suspense>
  );
}
