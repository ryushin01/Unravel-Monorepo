// 정적 데모(브라우저 데모) 전용 컴포넌트입니다.
// DemoAsync는 두 앱이 함께 쓰는 @unravel/app에 있고, 여기서는 앱 안의 가져오기 경로를 그대로 두려고 다시 내보냅니다.
// DemoTitle은 유저 웹에서만 쓰므로 이 파일에 둡니다.
"use client";

import { useEffect } from "react";

export { DemoAsync, type DemoRoute } from "@unravel/app/demo-async";

// 정적 데모에서 데이터를 읽은 뒤 문서 제목을 고칩니다(서버 화면의 generateMetadata 대신).
export function DemoTitle({ title }: { title: string }) {
  useEffect(() => {
    // 브라우저 탭에 보이는 제목을 바꿉니다.
    document.title = `${title} · Unravel`;
  }, [title]);
  // 화면에는 아무것도 그리지 않습니다. 제목만 바꾸는 컴포넌트입니다.
  return null;
}
