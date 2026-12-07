// 기업 콘솔 화면(/company)입니다. 내가 만든 코딩 테스트 목록을 보여 줍니다.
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

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function CompanyBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  const user = await getSession();
  // 로그인하지 않았으면 로그인 화면으로, 기업 담당자가 아니면 문제 목록으로 보냅니다.
  if (!user) redirect("/login?next=/company");
  if (user.role !== "company") redirect("/problems");
  // 이 기업이 만든 코딩 테스트만 가져옵니다. 어느 기업인지는 토큰으로 서버가 정합니다.
  const items = await api().listAssessments(await sessionToken());
  return (
    <>
      <PageHeader
        // 기업 이름이 없으면 빈 글자를 씁니다(?? 는 왼쪽이 null·undefined일 때만 오른쪽 값을 씁니다).
        kicker={`${user.companyName ?? ""} · CONSOLE`}
        title="코딩 테스트"
        lead="공개 문제로 코딩 테스트를 열고, 초대 코드를 지원자에게 보내 결과를 확인합니다."
        actions={
          // 다른 화면으로 가는 것은 링크입니다. 버튼처럼 보이게 클래스만 붙입니다.
          <Link href="/company/new" className={buttonClass({ variant: "primary" })}>
            새 코딩 테스트
          </Link>
        }
      />
      {/* 목록이 있으면 목록을, 없으면 빈 상태 문구를 보여 줍니다. */}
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
      {/* 본문이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <CompanyBody />
      </Suspense>
    </Container>
  );
}
