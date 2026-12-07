// 코딩 테스트 응시 화면(/tests/<attemptId>)의 서버 쪽입니다. 응시 정보를 읽고 문제 설명을 미리 그려 브라우저 쪽(AttemptWorkspace)에 넘깁니다.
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

// 브라우저 탭에 보일 제목입니다.
export const attemptMetadata: Metadata = { title: "코딩 테스트 응시 중" };

// Next.js 16에서 주소의 [attemptId] 값은 Promise로 옵니다. 그래서 await로 꺼냅니다.
type Params = Promise<{ attemptId: string }>;

// 화면의 본문입니다. 정적 데모가 이 함수를 브라우저에서 직접 부르기 때문에 따로 내보냅니다.
export async function AttemptBody({ params }: { params: Params }) {
  // "use no memo"는 React Compiler에게 "이 함수는 자동 메모를 하지 말라"고 알리는 지시문입니다.
  // 정적 데모는 이 함수를 컴포넌트가 아니라 일반 함수로 부르는데, 컴파일러가 넣는 메모 캐시는 컴포넌트 안에서만 동작하기 때문입니다.
  "use no memo";
  const { attemptId } = await params;
  // 로그인 쿠키에서 토큰을 꺼냅니다.
  const token = await sessionToken();
  // 로그인하지 않았으면 로그인 화면으로 보내되, 로그인 뒤 이 응시 화면으로 돌아오도록 next를 붙입니다.
  if (!token) redirect(`/login?next=/tests/${attemptId}`);
  // try 밖에서도 쓰려고 변수를 먼저 선언합니다.
  let view: AttemptView;
  try {
    view = await api().getAttemptView(token, attemptId);
  } catch (error) {
    // 없는 응시이거나 남의 응시이면 "찾을 수 없음" 화면을 보여 줍니다. 남의 것인지 없는 것인지 구별해 알려 주지 않습니다.
    if (isAppError(error) && (error.code === "NOT_FOUND" || error.code === "UNAUTHORIZED"))
      notFound();
    // 그 밖의 오류는 숨기지 않고 다시 던집니다.
    throw error;
  }
  // 문제 설명(마크다운)을 서버에서 미리 React 요소로 바꿉니다. 마크다운 파이프라인이 브라우저 번들에 들어가지 않습니다.
  // Object.fromEntries는 [이름, 값] 쌍의 배열을 { 이름: 값 } 객체로 바꿉니다.
  const statements = Object.fromEntries(
    // 문제마다 동시에 그리고(Promise.all) 모두 끝나면 이어 갑니다.
    await Promise.all(
      view.problems.map(async (problem) => [
        problem.slug,
        // headingOffset: 1은 마크다운의 제목 단계를 하나씩 낮춥니다(# → h2). 화면의 h1은 하나여야 하기 때문입니다.
        await renderContent(problem.statement, { idPrefix: "statement", headingOffset: 1 }),
      ]),
    ),
  );
  return (
    <>
      {/* 기업 이름과 코딩 테스트 제목을 제목 영역에 보여 줍니다. 설명이 빈 글자면 undefined로 바꿔 자리를 그리지 않습니다. */}
      <PageHeader
        kicker={`${view.assessment.companyName} · ASSESSMENT`}
        title={view.assessment.title}
        lead={view.assessment.description || undefined}
      />
      {/* 탭·타이머·편집기처럼 누르고 바뀌는 부분은 클라이언트 컴포넌트가 맡습니다. */}
      <AttemptWorkspace view={view} statements={statements} />
      {/* 데이터 원본(API·DB)에 닿지 못해 오프라인 데이터로 보여 주는 중이면 안내를 띄웁니다. */}
      <DataNotice />
    </>
  );
}

// Next.js가 이 주소에서 그리는 화면입니다. 틀은 바로 보여 주고 본문은 준비되는 대로 흘려보냅니다(스트리밍).
export function AttemptPage({ params }: { params: Params }) {
  return (
    // 편집기를 넓게 쓰도록 wide 틀을 씁니다.
    <Container wide>
      {/* Suspense는 안쪽(AttemptBody)이 데이터를 기다리는 동안 fallback을 보여 주는 경계입니다. */}
      <Suspense fallback={<Loading />}>
        <AttemptBody params={params} />
      </Suspense>
    </Container>
  );
}
