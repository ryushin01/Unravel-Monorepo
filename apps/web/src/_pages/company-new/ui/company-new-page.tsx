import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/entities/problem/index.server";
import { CreateAssessmentForm } from "@/features/assessment-manage";
import { getSession } from "@/shared/api/index.server";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";

export const companyNewMetadata: Metadata = { title: "새 코딩 테스트" };

async function Body() {
  const user = await getSession();
  if (!user) redirect("/login?next=/company/new");
  if (user.role !== "company") redirect("/problems");
  const problems = await getCatalog();
  return (
    <>
      <CreateAssessmentForm problems={problems} />
      <DataNotice />
    </>
  );
}

export function CompanyNewPage() {
  return (
    <Container>
      <PageHeader
        kicker="CONSOLE · NEW"
        title="새 코딩 테스트"
        lead={<Link href="/company">목록으로</Link>}
      />
      <Suspense fallback={<Loading />}>
        <Body />
      </Suspense>
    </Container>
  );
}
