"use client";

// 정적 데모 빌드에서 reset-demo-button.tsx 대신 쓰인다. 레이아웃(서버)에서 그리지만 액션이 브라우저 함수라 클라이언트 컴포넌트로 둔다.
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
