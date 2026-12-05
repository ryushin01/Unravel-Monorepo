import { isAppError } from "@unravel/core";
import type { AttemptView } from "@unravel/domain";
import { renderContent } from "@unravel/markdown";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { api, sessionToken } from "@/shared/api/index.server";
import { Container, Loading, PageHeader } from "@/shared/ui";
import { DataNotice } from "@/shared/ui/index.server";
import { AttemptWorkspace } from "./attempt-workspace";

export const attemptMetadata: Metadata = { title: "코딩 테스트 응시 중" };

type Params = Promise<{ attemptId: string }>;

export async function AttemptBody({ params }: { params: Params }) {
  // 정적 데모는 이 본문을 브라우저에서 함수로 불러 쓰므로(DemoAsync) React Compiler의 메모 캐시를 끈다.
  "use no memo";
  const { attemptId } = await params;
  const token = await sessionToken();
  if (!token) redirect(`/login?next=/tests/${attemptId}`);
  let view: AttemptView;
  try {
    view = await api().getAttemptView(token, attemptId);
  } catch (error) {
    if (isAppError(error) && (error.code === "NOT_FOUND" || error.code === "UNAUTHORIZED"))
      notFound();
    throw error;
  }
  const statements = Object.fromEntries(
    await Promise.all(
      view.problems.map(async (problem) => [
        problem.slug,
        await renderContent(problem.statement, { idPrefix: "statement", headingOffset: 1 }),
      ]),
    ),
  );
  return (
    <>
      <PageHeader
        kicker={`${view.assessment.companyName} · ASSESSMENT`}
        title={view.assessment.title}
        lead={view.assessment.description || undefined}
      />
      <AttemptWorkspace view={view} statements={statements} />
      <DataNotice />
    </>
  );
}

export function AttemptPage({ params }: { params: Params }) {
  return (
    <Container wide>
      <Suspense fallback={<Loading />}>
        <AttemptBody params={params} />
      </Suspense>
    </Container>
  );
}
