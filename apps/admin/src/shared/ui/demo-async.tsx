// 정적 데모(브라우저 데모) 전용 컴포넌트입니다. 서버 컴포넌트의 본문(async 함수)을 브라우저에서 불러 그 결과를 그립니다.
"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, useEffect, useState, useSyncExternalStore } from "react";
import { demoVersion, subscribeDemo } from "../api";

// 화면을 그릴 때 넘기는 "지금 주소"입니다(브라우저 주소창 기준).
export type DemoRoute = {
  // 경로 조각입니다. /problems/abc/ → ["problems", "abc"]
  segments: string[];
  // 주소의 ? 뒤 값입니다.
  search: Record<string, string>;
};

// 주소창을 읽어 DemoRoute로 바꿉니다.
function currentRoute(): DemoRoute {
  return {
    // 경로를 /로 나누고 빈 조각을 버린 뒤, %EC%9D%B4 같은 글자를 원래 글자로 되돌립니다.
    segments: window.location.pathname.split("/").filter(Boolean).map(decodeURIComponent),
    search: Object.fromEntries(new URLSearchParams(window.location.search)),
  };
}

// 불러온 결과입니다. key는 "어느 주소·어느 데이터 판의 결과인지"를 적어 둔 것입니다.
type State = { key: string; node?: ReactNode; error?: unknown };

// load는 컴포넌트 밖(모듈 수준)에 둔 함수로 넘겨야 합니다. 그릴 때마다 새 함수를 만들면 계속 다시 부르게 됩니다.
export function DemoAsync({
  load,
  fallback = null,
}: {
  load: (route: DemoRoute) => Promise<ReactNode>;
  fallback?: ReactNode;
}) {
  // 지금 경로와 ? 뒤 값입니다. 주소가 바뀌면 다시 그려집니다.
  const pathname = usePathname();
  const search = useSearchParams().toString();
  // 데이터 판 번호를 구독합니다. useSyncExternalStore는 React 밖의 값(여기서는 모듈 변수)을 안전하게 읽는 훅입니다.
  // 셋째 인자는 서버에서 그릴 때 쓸 값입니다(늘 0).
  const version = useSyncExternalStore(subscribeDemo, demoVersion, () => 0);
  // 주소나 데이터 판이 바뀌면 key가 바뀌고, 아래 Effect가 다시 실행됩니다.
  const key = `${pathname}?${search}#${version}`;
  const [state, setState] = useState<State | null>(null);

  // 본문 함수를 부르고, 끝나면 결과를 상태에 넣습니다.
  useEffect(() => {
    // 이 Effect가 아직 유효한지 표시합니다. 주소가 바뀐 뒤 늦게 도착한 옛 결과를 버리기 위해서입니다.
    let alive = true;
    // then의 첫 함수는 성공, 둘째 함수는 실패일 때 불립니다.
    load(currentRoute()).then(
      (node) => alive && setState({ key, node }),
      (error: unknown) => alive && setState({ key, error }),
    );
    // 다음 실행 직전이나 화면을 떠날 때 "이 결과는 이제 쓰지 않는다"고 표시합니다.
    return () => {
      alive = false;
    };
  }, [load, key]);

  // 본문이 던진 오류(redirect()·notFound() 포함)를 그리는 중에 다시 던집니다. 그래야 Next.js가 주소 이동과 "찾을 수 없음" 화면을 처리합니다.
  if (state?.error && state.key === key) throw state.error;
  // 아직 결과가 없으면 fallback을 보여 줍니다. 주소가 바뀌어 새로 읽는 동안에는 이전 화면을 그대로 둡니다(깜빡이지 않습니다).
  return state ? state.node : fallback;
}
