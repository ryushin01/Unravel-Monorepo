// 로그아웃 버튼입니다. 폼으로 서버 액션을 부르므로 자바스크립트 없이도 동작하는 서버 컴포넌트입니다.
import { Button } from "@unravel/ui";
import { logoutAction } from "../api/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      {/* quiet는 눈에 덜 띄는 모양, small은 작은 크기입니다. */}
      <Button type="submit" variant="quiet" size="small">
        로그아웃
      </Button>
    </form>
  );
}
