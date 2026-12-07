"use client";

import { useEffect, useState } from "react";
import { readNumber } from "./prefs";

/**
 * 이 브라우저(localStorage)에 적어 둔 숫자를 화면이 뜬 뒤에 읽는다.
 * 서버가 그린 HTML과 브라우저의 첫 렌더링이 같아야 하므로 처음에는 null(아직 모름)이고, 읽고 나면 숫자가 된다.
 */
export function useStoredNumber(key: string): number | null {
  const [value, setValue] = useState<number | null>(null);
  useEffect(() => setValue(readNumber(key)), [key]);
  return value;
}
