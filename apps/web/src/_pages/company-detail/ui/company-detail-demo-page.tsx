// 정적 데모에서 쓰는 코딩 테스트 결과 화면입니다. 서버 화면의 본문 함수를 브라우저에서 직접 부릅니다.
"use client";

import { Suspense } from "react";
import { Container, Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { CompanyDetailBody } from "./company-detail-page";

// 주소 /company/<id>/ 에서 id를, 주소 뒤의 ?created=1 같은 값은 search에서 읽어 서버 화면과 같은 모양(Promise)으로 넘깁니다.
const load = ({ segments, search }: DemoRoute) =>
  CompanyDetailBody({
    params: Promise.resolve({ id: segments[1] ?? "" }),
    searchParams: Promise.resolve(search),
  });

export function CompanyDetailDemoPage() {
  return (
    <Container>
      {/* load가 끝날 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <DemoAsync load={load} fallback={<Loading />} />
      </Suspense>
    </Container>
  );
}
