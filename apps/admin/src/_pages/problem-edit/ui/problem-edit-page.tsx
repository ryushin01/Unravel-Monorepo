// 문제 편집(/problems/<id>)과 새 문제(/problems/new) 화면의 서버 쪽입니다. 권한을 확인하고 문제를 읽어 편집기에 넘깁니다.
import { isAppError } from "@unravel/core";
import type { ProblemFull } from "@unravel/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { api, requireAdmin, sessionToken } from "@/shared/api/index.server";
import { webUrl } from "@/shared/config";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { ProblemEditor } from "./problem-editor";

// 두 화면의 브라우저 탭 제목입니다.
export const problemEditMetadata: Metadata = { title: "문제 편집" };
export const problemNewMetadata: Metadata = { title: "새 문제" };

// 주소의 [id] 값은 Promise로 옵니다.
type Params = Promise<{ id: string }>;

// 문제 편집 화면의 본문입니다.
export async function ProblemEditBody({ params }: { params: Params }) {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  // 운영자가 아니면 로그인 화면으로 보냅니다.
  await requireAdmin();
  const { id } = await params;
  let problem: ProblemFull;
  try {
    // 비공개 문제와 숨은 테스트까지 포함한 전체 내용을 읽습니다(운영자 전용).
    problem = await api().adminGetProblem(await sessionToken(), id);
  } catch (error) {
    // 없는 문제면 "찾을 수 없음" 화면을 보여 줍니다.
    if (isAppError(error) && error.code === "NOT_FOUND") notFound();
    throw error;
  }
  return (
    <>
      <PageHeader
        kicker={`Operations · ${problem.slug}`}
        title={problem.title}
        lead={
          <>
            <Link href="/problems">목록으로</Link>
            {/* 공개된 문제에만 "유저 웹에서 보기" 링크를 붙입니다. 유저 웹은 다른 사이트라서 <a>를 씁니다. */}
            {problem.published ? (
              <>
                {" · "}
                <a href={`${webUrl}/problems/${problem.slug}`}>유저 웹에서 보기</a>
              </>
            ) : null}
          </>
        }
      />
      {/* 편집기는 입력을 다루므로 클라이언트 컴포넌트입니다. 읽어 온 문제를 처음 값으로 넘깁니다. */}
      <ProblemEditor initial={problem} />
      <DataNotice />
    </>
  );
}

// 새 문제 화면의 본문입니다. 처음 값 없이 빈 편집기를 엽니다.
export async function ProblemNewBody() {
  // 정적 데모가 이 함수를 일반 함수로 부르므로 React Compiler의 자동 메모를 끕니다.
  "use no memo";
  await requireAdmin();
  return (
    <>
      <ProblemEditor />
      <DataNotice />
    </>
  );
}

// Next.js가 /problems/<id>에서 그리는 화면입니다.
export function ProblemEditPage({ params }: { params: Params }) {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <ProblemEditBody params={params} />
      </Suspense>
    </Container>
  );
}

// Next.js가 /problems/new에서 그리는 화면입니다. 제목 영역은 바로 그리고 본문만 기다립니다.
export function ProblemNewPage() {
  return (
    <Container>
      <PageHeader
        kicker="Operations · New"
        title="새 문제"
        lead={<Link href="/problems">목록으로</Link>}
      />
      <Suspense fallback={<Loading />}>
        <ProblemNewBody />
      </Suspense>
    </Container>
  );
}
