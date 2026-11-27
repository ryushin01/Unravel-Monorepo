import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";

export function NotFoundPage() {
  return (
    <Container>
      <PageHeader
        kicker="404 · LOST IN THE TANGLE"
        title="찾는 페이지가 없습니다"
        lead="주소가 바뀌었거나 공개되지 않은 문제입니다."
      />
      <p>
        <Link href="/problems" className={buttonClass({ variant: "primary" })}>
          문제 목록으로
        </Link>
      </p>
      {/* 없는 쪽에서도 데이터 원본이 끊긴 상태면 같은 안내를 보여 준다. */}
      <Suspense>
        <DataNotice />
      </Suspense>
    </Container>
  );
}
