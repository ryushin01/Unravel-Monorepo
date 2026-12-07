// 정적 데모(브라우저 데모) 전용 컴포넌트입니다.
// 서버가 있으면 서버 컴포넌트가 데이터를 읽어 화면을 그리지만, 정적 데모에는 서버가 없습니다.
// 그래서 서버 컴포넌트의 본문(async 함수)을 브라우저에서 "그냥 함수로" 불러 결과를 그립니다.
"use client";

// usePathname·useSearchParams는 지금 주소를 알려 주는 Next.js 훅입니다. 주소가 바뀌면 컴포넌트가 다시 그려집니다.
import { usePathname, useSearchParams } from "next/navigation";
// useSyncExternalStore는 React 바깥의 값(여기서는 데이터 판 번호)을 안전하게 구독하는 훅입니다.
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { demoVersion, subscribeDemo } from "../api";

// 정적 데모에서 화면을 그릴 때 넘기는 지금 주소입니다(브라우저 주소창 기준).
export type DemoRoute = {
  // 경로 조각입니다. /problems/two-sum/ → ["problems", "two-sum"]
  segments: string[];
  search: Record<string, string>;
};

// 주소창에서 지금 주소를 읽습니다.
function currentRoute(): DemoRoute {
  return {
    // "/"로 나누고 빈 조각(맨 앞·맨 뒤)을 뺀 뒤, %ED%95%9C 같은 인코딩을 원래 글자로 되돌립니다.
    segments: window.location.pathname.split("/").filter(Boolean).map(decodeURIComponent),
    // URLSearchParams를 { 이름: 값 } 객체로 바꿉니다.
    search: Object.fromEntries(new URLSearchParams(window.location.search)),
  };
}

// 불러온 결과를 담는 모양입니다. key는 "어느 주소·어느 판의 결과인지"입니다.
type State = { key: string; node?: ReactNode; error?: unknown };

// load는 모듈 수준 함수로 넘겨야 합니다. 렌더링마다 새 함수를 만들면 effect가 그때마다 다시 실행되어 끝없이 다시 부릅니다.
export function DemoAsync({
  load,
  fallback = null,
}: {
  load: (route: DemoRoute) => Promise<ReactNode>;
  fallback?: ReactNode;
}) {
  const pathname = usePathname();
  // 검색어를 문자열로 바꿔 둡니다. 객체는 렌더링마다 새로 만들어져 비교할 수 없기 때문입니다.
  const search = useSearchParams().toString();
  // 데이터 판 번호를 구독합니다. 세 번째 인자는 서버에서 쓸 값인데, 서버에는 판이 없으므로 0입니다.
  const version = useSyncExternalStore(subscribeDemo, demoVersion, () => 0);
  // 주소·검색어·판 번호를 한 줄로 이은 열쇠입니다. 셋 중 하나라도 바뀌면 다시 불러옵니다.
  const key = `${pathname}?${search}#${version}`;
  const [state, setState] = useState<State | null>(null);

  // 열쇠가 바뀔 때마다 본문을 다시 부릅니다.
  useEffect(() => {
    // 응답이 늦게 온 사이에 주소가 바뀌었을 수 있습니다. alive가 false면 낡은 응답이므로 버립니다(경쟁 상태 방지).
    let alive = true;
    load(currentRoute()).then(
      // 성공하면 그릴 요소를 담습니다.
      (node) => alive && setState({ key, node }),
      // 실패하면 오류를 담아 둡니다. 여기서 바로 던지지 않는 까닭은 아래에 있습니다.
      (error: unknown) => alive && setState({ key, error }),
    );
    return () => {
      // 정리 함수입니다. 열쇠가 바뀌거나 화면을 떠나면 React가 부릅니다.
      alive = false;
    };
  }, [load, key]);

  // 본문이 던진 redirect()·notFound()는 Next.js가 "렌더링 중에 던져진 것"만 처리합니다.
  // 그래서 effect에서 잡아 둔 오류를 렌더링 중에 다시 던집니다. 열쇠가 같을 때만(지금 주소의 오류일 때만) 던집니다.
  if (state?.error && state.key === key) throw state.error;
  // 아직 아무것도 불러오지 못했으면 대신 보여 줄 것(fallback)을 그립니다.
  return state ? state.node : fallback;
}

// 정적 데모에서 데이터를 읽은 뒤 문서 제목을 고칩니다(서버 화면의 generateMetadata 대신).
export function DemoTitle({ title }: { title: string }) {
  useEffect(() => {
    // 브라우저 탭에 보이는 제목을 바꿉니다.
    document.title = `${title} · Unravel`;
  }, [title]);
  // 화면에는 아무것도 그리지 않습니다. 제목만 바꾸는 컴포넌트입니다.
  return null;
}
