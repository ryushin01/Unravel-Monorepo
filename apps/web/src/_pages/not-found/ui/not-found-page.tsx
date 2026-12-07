// 없는 주소이거나 공개되지 않은 문제일 때 보여 주는 화면입니다.
import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Suspense } from "react";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";

export function NotFoundPage() {
  return (
    <Container>
      {/* 무엇이 잘못됐는지와 다음에 할 수 있는 일을 알려 줍니다. */}
      <PageHeader
        kicker="404 · LOST IN THE TANGLE"
        title="찾는 페이지가 없습니다"
        lead="주소가 바뀌었거나 공개되지 않은 문제입니다."
      />
      <p>
        {/* 막다른 길이 되지 않도록 문제 목록으로 가는 링크를 둡니다. */}
        <Link href="/problems" className={buttonClass({ variant: "primary" })}>
          문제 목록으로
        </Link>
      </p>
      {/* 이 화면에서도 데이터 원본이 끊긴 상태면 같은 안내를 보여 줍니다(문제가 없어서가 아니라 연결이 끊겨 못 찾았을 수 있습니다). */}
      <Suspense>
        <DataNotice />
      </Suspense>
    </Container>
  );
}
