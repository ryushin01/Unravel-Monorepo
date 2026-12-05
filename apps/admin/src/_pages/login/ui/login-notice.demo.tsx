"use client";

import { DemoAsync, type DemoRoute } from "@/shared/ui/demo-async";
import { NoticeView } from "./notice-view";

// 정적 데모 빌드에서 login-notice.tsx 대신 쓰인다. 주소의 검색어를 브라우저에서 읽는다.
const load = async ({ search }: DemoRoute) => <NoticeView params={search} />;

export function Notice(_props: { searchParams?: unknown }) {
  return <DemoAsync load={load} />;
}
