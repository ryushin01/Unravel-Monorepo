import { buttonClass } from "@unravel/ui";
import Link from "next/link";
import { Container, PageHeader } from "@/shared/ui";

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
    </Container>
  );
}
