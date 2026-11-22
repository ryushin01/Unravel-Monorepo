import { Button } from "@unravel/ui";
import { logoutAction } from "../api/actions";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <Button type="submit" variant="quiet" size="small">
        로그아웃
      </Button>
    </form>
  );
}
