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
