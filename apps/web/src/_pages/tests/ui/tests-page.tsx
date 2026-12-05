import { Panel } from "@unravel/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { InviteForm } from "@/features/attempt";
import { getSession } from "@/shared/api/index.server";
import { Container, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import styles from "./tests.module.scss";

export const testsMetadata: Metadata = { title: "코딩 테스트 응시" };

type Search = Promise<Record<string, string | string[] | undefined>>;

export async function TestsBody({ searchParams }: { searchParams: Search }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const params = await searchParams;
  const code = typeof params.code === "string" ? params.code.slice(0, 6) : undefined;
  const user = await getSession();
  return (
    <Panel title="초대 코드로 시작하기" id="invite">
      {user?.role === "learner" ? (
        <InviteForm defaultCode={code} />
      ) : (
        <p className={styles.lead}>
          응시는 학습자 계정으로 합니다.{" "}
          <Link href={`/login?next=${encodeURIComponent(`/tests${code ? `?code=${code}` : ""}`)}`}>
            로그인하고 응시하기
          </Link>
        </p>
      )}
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

export function TestsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Container>
      <PageHeader
        kicker="ASSESSMENT"
        title="코딩 테스트 응시"
        lead="기업에서 받은 초대 코드로 코딩 테스트를 시작합니다."
      />
      <Suspense>
        <TestsBody searchParams={searchParams} />
        <DataNotice />
      </Suspense>
    </Container>
  );
}
