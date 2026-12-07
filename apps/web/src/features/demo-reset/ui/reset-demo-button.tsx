// "데모 데이터 초기화" 버튼입니다. 폼으로 서버 액션을 부릅니다.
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
