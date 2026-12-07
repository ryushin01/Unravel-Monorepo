// 없는 주소일 때 보여 주는 화면입니다.
import Link from "next/link";
import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";

export function NotFoundPage() {
  return (
    <Container>
      {/* 막다른 길이 되지 않도록 대시보드로 가는 링크를 둡니다. */}
      <PageHeader
        kicker="404"
        title="찾는 페이지가 없습니다"
        lead={<Link href="/">대시보드로</Link>}
      />
      {/* 이 화면에서도 데이터 원본이 끊긴 상태면 같은 안내를 보여 줍니다. */}
      <Suspense>
        <DataNotice />
      </Suspense>
    </Container>
  );
}
