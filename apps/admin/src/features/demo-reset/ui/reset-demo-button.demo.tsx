// 정적 데모 빌드에서 reset-demo-button.tsx 대신 연결되는 파일입니다.
// 레이아웃(서버 컴포넌트)에서 그리지만, 액션이 브라우저 함수라서 클라이언트 컴포넌트("use client")로 둡니다.
"use client";

import { Button } from "@unravel/ui";
import { resetDemoAction } from "../api/actions";

export function ResetDemoButton() {
  return (
    // 폼의 action에 함수를 넘기면 제출할 때 그 함수가 불립니다.
    <form action={resetDemoAction}>
      <Button type="submit" size="small">
        데모 데이터 초기화
      </Button>
    </form>
  );
}
