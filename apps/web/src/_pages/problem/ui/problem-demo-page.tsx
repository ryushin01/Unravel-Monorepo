// 정적 데모에서 쓰는 문제 상세 화면입니다. 주소 /problems/<slug>/ 에서 slug를 읽어 서버 화면과 같은 본문을 그립니다.
"use client";

import { Suspense } from "react";
import { getProblemMeta } from "@/entities/problem/index.server";
import { Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute, DemoTitle } from "@/shared/ui/demo-async";
import { ProblemBody } from "./problem-page";

// 본문과 제목 정보를 함께 불러옵니다.
async function load({ segments }: DemoRoute) {
  // 주소 조각의 두 번째가 문제 주소 이름입니다. 없으면 빈 글자로 두어 "찾을 수 없음"으로 이어지게 합니다.
  const slug = segments[1] ?? "";
  // Promise.all은 두 일을 동시에 시작하고 둘 다 끝나면 이어 갑니다. 하나씩 기다리는 것보다 빠릅니다.
  const [body, meta] = await Promise.all([
    ProblemBody({ params: Promise.resolve({ slug }) }),
    getProblemMeta(slug),
  ]);
  return (
    <>
      {/* 정적 파일의 <title>은 "문제"로 고정되어 있어, 문제를 알게 된 뒤 브라우저에서 제목을 바꿉니다. */}
      {meta ? <DemoTitle title={meta.title} /> : null}
      {body}
    </>
  );
}

export function ProblemDemoPage() {
  return (
    // 문제를 읽는 동안 보여 줄 문구를 화면에 맞게 바꿉니다.
    <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
      <DemoAsync load={load} fallback={<Loading label="문제를 불러오는 중" />} />
    </Suspense>
  );
}
