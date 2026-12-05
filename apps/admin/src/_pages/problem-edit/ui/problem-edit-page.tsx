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

export const problemEditMetadata: Metadata = { title: "문제 편집" };
export const problemNewMetadata: Metadata = { title: "새 문제" };

type Params = Promise<{ id: string }>;

export async function ProblemEditBody({ params }: { params: Params }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  await requireAdmin();
  const { id } = await params;
  let problem: ProblemFull;
  try {
    problem = await api().adminGetProblem(await sessionToken(), id);
  } catch (error) {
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
            {problem.published ? (
              <>
                {" · "}
                <a href={`${webUrl}/problems/${problem.slug}`}>유저 웹에서 보기</a>
              </>
            ) : null}
          </>
        }
      />
      <ProblemEditor initial={problem} />
      <DataNotice />
    </>
  );
}

export async function ProblemNewBody() {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  await requireAdmin();
  return (
    <>
      <ProblemEditor />
      <DataNotice />
    </>
  );
}

export function ProblemEditPage({ params }: { params: Params }) {
  return (
    <Container>
      <Suspense fallback={<Loading />}>
        <ProblemEditBody params={params} />
      </Suspense>
    </Container>
  );
}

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
