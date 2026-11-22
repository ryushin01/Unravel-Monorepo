import Link from "next/link";
import { Container, PageHeader } from "@/shared/ui";

export function NotFoundPage() {
  return (
    <Container>
      <PageHeader
        kicker="404"
        title="찾는 페이지가 없습니다"
        lead={<Link href="/">대시보드로</Link>}
      />
    </Container>
  );
}
