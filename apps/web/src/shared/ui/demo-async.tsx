"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { demoVersion, subscribeDemo } from "../api";

/** 정적 데모에서 화면을 그릴 때 넘기는 지금 주소(브라우저 주소창 기준). */
export type DemoRoute = {
  /** 경로 조각. `/problems/two-sum/` → ["problems", "two-sum"] */
  segments: string[];
  search: Record<string, string>;
};

function currentRoute(): DemoRoute {
  return {
    segments: window.location.pathname.split("/").filter(Boolean).map(decodeURIComponent),
    search: Object.fromEntries(new URLSearchParams(window.location.search)),
  };
}

type State = { key: string; node?: ReactNode; error?: unknown };

/**
 * 정적 데모(브라우저 데모) 전용. 서버 컴포넌트 본문(async 함수)을 브라우저에서 불러 그린다.
 * 주소·데이터 판이 바뀌면 다시 부르고, 본문이 던진 redirect()·notFound()는 렌더링 중에 다시 던져 Next.js가 처리하게 한다.
 * load는 모듈 수준 함수로 넘긴다(렌더링마다 새로 만들면 계속 다시 부름).
 */
export function DemoAsync({
  load,
  fallback = null,
}: {
  load: (route: DemoRoute) => Promise<ReactNode>;
  fallback?: ReactNode;
}) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const version = useSyncExternalStore(subscribeDemo, demoVersion, () => 0);
  const key = `${pathname}?${search}#${version}`;
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    let alive = true;
    load(currentRoute()).then(
      (node) => alive && setState({ key, node }),
      (error: unknown) => alive && setState({ key, error }),
    );
    return () => {
      alive = false;
    };
  }, [load, key]);

  if (state?.error && state.key === key) throw state.error;
  return state ? state.node : fallback;
}

/** 정적 데모에서 데이터를 읽은 뒤 문서 제목을 고친다(서버 화면의 generateMetadata 대신). */
export function DemoTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = `${title} · Unravel`;
  }, [title]);
  return null;
}
