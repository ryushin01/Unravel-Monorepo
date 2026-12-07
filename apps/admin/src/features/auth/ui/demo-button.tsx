// "운영자로 둘러보기" 버튼입니다. 데모 모드의 로그인 화면에만 나옵니다.
import { buttonClass } from "@unravel/ui";
import { demoLoginAction } from "../api/actions";

export function DemoAdminButton() {
  return (
    // <form action={서버 액션}>은 자바스크립트가 아직 준비되지 않아도 동작합니다. 버튼을 누르면 폼이 서버 액션을 부릅니다.
    <form action={demoLoginAction}>
      {/* 폼 안의 버튼은 type="submit"을 분명히 적습니다. block은 가로를 꽉 채웁니다. */}
      <button type="submit" className={buttonClass({ variant: "primary", block: true })}>
        운영자로 둘러보기
      </button>
    </form>
  );
}
