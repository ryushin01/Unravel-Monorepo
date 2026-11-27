import Link from "next/link";
import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";

export function NotFoundPage() {
  return (
    <Container>
      <PageHeader
        kicker="404"
        title="찾는 페이지가 없습니다"
        lead={<Link href="/">대시보드로</Link>}
      />
      {/* 없는 쪽에서도 데이터 원본이 끊긴 상태면 같은 안내를 보여 준다. */}
      <Suspense>
        <DataNotice />
      </Suspense>
    </Container>
  );
}
