// 정적 데모 빌드에서 data-notice.tsx 대신 쓰이는 파일입니다.
"use client";

import { StatusMessage } from "@unravel/ui";
import { useEffect, useState } from "react";
import { isDataFallback } from "../api/index.server";

// 새 판에 맞추지 못해 이 브라우저의 데모 데이터를 처음 상태로 다시 만들었을 때만 문구가 나옵니다.
// 평소에는 빈 상자만 그립니다(화면 구조를 서버 빌드와 같게 두고, 문구가 생길 때 낭독기가 읽게 함).
export function DataNotice() {
  const [rebuilt, setRebuilt] = useState(false);
  useEffect(() => {
    // DB를 열지 못한 오류는 화면 본문이 알리므로 여기서는 안내만 띄우지 않습니다.
    isDataFallback().then(setRebuilt, () => {});
  }, []);
  return (
    <StatusMessage>
      {rebuilt
        ? "데모가 새 버전으로 바뀌면서 이 브라우저의 데모 데이터를 처음 상태로 되돌렸습니다. 전에 바꾼 내용은 지워졌습니다."
        : null}
    </StatusMessage>
  );
}
