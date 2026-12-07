// 코딩 테스트 응시 입구(/tests)입니다. 기업에서 받은 초대 코드를 넣어 응시를 시작합니다.
import { Panel } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { InviteForm } from "@/features/attempt";
import { getSession } from "@/shared/api/index.server";
import { type SearchParams, stringParam } from "@/shared/lib";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./tests.module.scss";

export const testsMetadata: Metadata = { title: "코딩 테스트 응시" };

// 화면의 본문입니다. 정적 데모가 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function TestsBody({ searchParams }: { searchParams: SearchParams }) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  const params = await searchParams;
  // 주소의 ?code=… 를 읽어 입력칸에 미리 채웁니다. 초대 코드는 6자라 그보다 길면 자릅니다.
  const code = stringParam(params, "code")?.slice(0, 6);
  const user = await getSession();
  return (
    <Panel title="초대 코드로 시작하기" id="invite">
      {/* 학습자로 로그인했으면 코드 입력 폼을, 아니면 로그인 안내를 보여 줍니다. */}
      {user?.role === "learner" ? (
        <InviteForm defaultCode={code} />
      ) : (
        // 로그인 뒤 이 화면으로(코드가 있으면 코드와 함께) 돌아오게 주소를 붙입니다.
        <p className={styles.lead}>
          응시는 학습자 계정으로 합니다.{" "}
          <Link href={`/login?next=${encodeURIComponent(`/tests${code ? `?code=${code}` : ""}`)}`}>
            로그인하고 응시하기
          </Link>
        </p>
      )}
      {/* 응시 전에 알아야 할 규칙입니다. */}
      <ul className={styles.rules}>
        <li>시작한 때부터 정해진 시간이 흐르며, 다시 들어와도 시간은 이어집니다.</li>
        <li>문제마다 여러 번 제출할 수 있고 가장 좋은 결과가 점수가 됩니다.</li>
        <li>응시 중에는 단계별 해설이 보이지 않습니다.</li>
        <li>
          코드는 내 브라우저의 격리된 워커에서만 실행되고, 기업은 제출한 코드를 다시 채점해
          확인합니다.
        </li>
      </ul>
    </Panel>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다.
export function TestsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Container>
      {/* 제목 영역은 기다리지 않고 바로 그립니다. */}
      <PageHeader
        kicker="ASSESSMENT"
        title="코딩 테스트 응시"
        lead="기업에서 받은 초대 코드로 코딩 테스트를 시작합니다."
      />
      {/* 로그인 정보를 읽는 본문과 데이터 안내는 Suspense 안에 둡니다. */}
      <Suspense>
        <TestsBody searchParams={searchParams} />
        <DataNotice />
      </Suspense>
    </Container>
  );
}
