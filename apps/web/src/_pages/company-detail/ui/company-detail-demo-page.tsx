"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { CompanyDetailBody } from "./company-detail-page";

// 정적 데모(브라우저 데모) 화면. 주소 /company/<id>/에서 id를 읽어 서버 화면과 같은 본문을 그린다.
const load = ({ segments, search }: DemoRoute) =>
  CompanyDetailBody({
    params: Promise.resolve({ id: segments[1] ?? "" }),
    searchParams: Promise.resolve(search),
  });

export function CompanyDetailDemoPage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
