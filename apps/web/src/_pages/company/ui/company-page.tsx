import { buttonClass, EmptyState } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { api, getSession, sessionToken } from "@/shared/api/index.server";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { AssessmentList } from "./assessment-list";

export const companyMetadata: Metadata = { title: "기업 콘솔" };

export async function CompanyBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const user = await getSession();
  if (!user) redirect("/login?next=/company");
  if (user.role !== "company") redirect("/problems");
  const items = await api().listAssessments(await sessionToken());
  return (
    <>
      <PageHeader
        kicker={`${user.companyName ?? ""} · CONSOLE`}
        title="코딩 테스트"
        lead="공개 문제로 코딩 테스트를 열고, 초대 코드를 지원자에게 보내 결과를 확인합니다."
        actions={
          <Link href="/company/new" className={buttonClass({ variant: "primary" })}>
            새 코딩 테스트
          </Link>
        }
      />
      {items.length ? (
        <AssessmentList items={items} />
      ) : (
        <EmptyState title="아직 만든 코딩 테스트가 없습니다." />
      )}
      <DataNotice />
    </>
  );
}

export function CompanyPage() {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <CompanyBody />
      </Suspense>
    </Container>
  );
}
