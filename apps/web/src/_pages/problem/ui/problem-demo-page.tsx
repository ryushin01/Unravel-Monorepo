"use client";

import { Suspense } from "react";
import { getProblemMeta } from "@/entities/problem/index.server";
import { Loading } from "@/shared/ui";
import { DemoAsync, type DemoRoute, DemoTitle } from "@/shared/ui/demo-async";
import { ProblemBody } from "./problem-page";

// 정적 데모(브라우저 데모) 화면. 주소 /problems/<slug>/에서 slug를 읽어 서버 화면과 같은 본문을 그린다.
async function load({ segments }: DemoRoute) {
  const slug = segments[1] ?? "";
  const [body, meta] = await Promise.all([
    ProblemBody({ params: Promise.resolve({ slug }) }),
    getProblemMeta(slug),
  ]);
  return (
    <>
      {meta ? <DemoTitle title={meta.title} /> : null}
      {body}
    </>
  );
}

export function ProblemDemoPage() {
  return (
    <Suspense fallback={<Loading label="문제를 불러오는 중" />}>
      <DemoAsync load={load} fallback={<Loading label="문제를 불러오는 중" />} />
    </Suspense>
  );
}
