"use client";

// 정적 데모 빌드에서 demo-button.tsx 대신 쓰인다. 로그인 화면(서버)에서 그리지만 액션이 브라우저 함수라 클라이언트 컴포넌트로 둔다.
import { buttonClass } from "@unravel/ui";
import { demoLoginAction } from "../api/actions";

export function DemoAdminButton() {
  return (
    <form action={demoLoginAction}>
      <button type="submit" className={buttonClass({ variant: "primary", block: true })}>
        운영자로 둘러보기
      </button>
    </form>
  );
}
