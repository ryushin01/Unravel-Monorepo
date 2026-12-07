// "데모 데이터 초기화" 버튼입니다. 데모 안내 띠 안에 들어갑니다.
import { Button } from "@unravel/ui";
import { resetDemoAction } from "../api/actions";

export function ResetDemoButton() {
  return (
    // 폼으로 서버 액션을 부르므로 자바스크립트가 준비되기 전에도 동작합니다.
    <form action={resetDemoAction}>
      <Button type="submit" size="small">
        데모 데이터 초기화
      </Button>
    </form>
  );
}
