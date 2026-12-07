// 정적 데모 빌드에서 reset-demo-button.tsx 대신 쓰이는 파일입니다.
// 레이아웃(서버 컴포넌트)에서 그리지만, 정적 데모의 액션은 브라우저 함수라 서버에서 브라우저로 넘길 수 없습니다. 그래서 이 버튼을 클라이언트 컴포넌트로 둡니다.
"use client";

import { Button } from "@unravel/ui";
import { resetDemoAction } from "../api/actions";

export function ResetDemoButton() {
  return (
    <form action={resetDemoAction}>
      <Button type="submit" size="small">
        데모 데이터 초기화
      </Button>
    </form>
  );
}
