// 기업 담당자가 새 코딩 테스트를 만드는 화면(/company/new)입니다.

import { LEVELS, levelLabel } from "@unravel/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCatalog } from "@/entities/problem/index.server";
import { getSession } from "@/shared/api/index.server";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { CreateAssessmentForm } from "./create-form";

export const companyNewMetadata: Metadata = { title: "새 코딩 테스트" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function CompanyNewBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  const user = await getSession();
  // 로그인하지 않았으면 로그인 화면으로, 기업 담당자가 아니면 문제 목록으로 보냅니다.
  if (!user) redirect("/login?next=/company/new");
  if (user.role !== "company") redirect("/problems");
  // 출제할 문제를 고를 수 있도록 공개 문제 목록을 읽습니다(캐시된 값).
  const problems = await getCatalog();
  return (
    <>
      {/* 폼은 입력을 다루므로 클라이언트 컴포넌트입니다. 서버에서 읽은 목록을 prop으로 넘깁니다. */}
      {/* 난이도 이름은 서버에서 붙여 넘깁니다. 클라이언트가 @unravel/domain 값을 가져오면 zod 스키마까지 번들에 들어가기 때문입니다. */}
      <CreateAssessmentForm
        problems={problems}
        levels={LEVELS.map((level) => ({ level, label: `Lv.${level} ${levelLabel[level]}` }))}
      />
      <DataNotice />
    </>
  );
}

export function CompanyNewPage() {
  return (
    <Container>
      {/* 제목 영역은 데이터를 기다리지 않고 바로 그립니다. lead 자리에 글자 대신 링크를 넣었습니다. */}
      <PageHeader
        kicker="CONSOLE · NEW"
        title="새 코딩 테스트"
        lead={<Link href="/company">목록으로</Link>}
      />
      {/* 본문이 준비될 때까지 "불러오는 중"을 보여 줍니다. */}
      <Suspense fallback={<Loading />}>
        <CompanyNewBody />
      </Suspense>
    </Container>
  );
}
