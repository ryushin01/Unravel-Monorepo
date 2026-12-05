"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync } from "@/shared/ui/demo-async";
import { MeBody } from "./me-page";

// 정적 데모(브라우저 데모) 화면. 서버 화면과 같은 본문을 브라우저에서 불러 그린다.
const load = () => MeBody();

export function MeDemoPage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
