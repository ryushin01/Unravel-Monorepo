// 이 브라우저(localStorage)에 적어 둔 숫자를 읽는 훅입니다. 훅은 브라우저에서만 돌므로 "use client"를 붙입니다.
"use client";

import { useEffect, useState } from "react";
import { readNumber } from "./prefs";

// 화면이 뜬 뒤에 읽습니다. 서버가 그린 HTML과 브라우저의 첫 렌더링이 같아야 하기 때문입니다(다르면 하이드레이션 오류).
// 그래서 처음에는 null(아직 모름)이고, 읽고 나면 숫자가 됩니다.
export function useStoredNumber(key: string): number | null {
  // 처음 값은 서버·브라우저 모두 null입니다.
  const [value, setValue] = useState<number | null>(null);
  // useEffect는 화면이 그려진 뒤 브라우저에서만 실행됩니다. 여기서 localStorage를 읽어 값을 채웁니다. key가 바뀌면 다시 읽습니다.
  useEffect(() => setValue(readNumber(key)), [key]);
  return value;
}
