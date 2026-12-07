// 정적 데모 빌드에서 demo-button.tsx 대신 연결되는 파일입니다.
// 로그인 화면(서버 컴포넌트)에서 그리지만, 액션이 서버 액션이 아니라 브라우저 함수라서 클라이언트 컴포넌트("use client")로 둡니다.
"use client";

import { buttonClass } from "@unravel/ui";
import { demoLoginAction } from "../api/actions";

export function DemoAdminButton() {
  return (
    // 폼의 action에 함수를 넘기면 제출할 때 그 함수가 불립니다.
    <form action={demoLoginAction}>
      <button type="submit" className={buttonClass({ variant: "primary", block: true })}>
        운영자로 둘러보기
      </button>
    </form>
  );
}
