import { Button } from "@unravel/ui";
import { setStatusAction } from "../api/actions";

export function StatusToggle({ id, status }: { id: string; status: "open" | "closed" }) {
  return (
    <form action={setStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status === "open" ? "closed" : "open"} />
      <Button type="submit" variant={status === "open" ? "danger" : "ghost"} size="small">
        {status === "open" ? "응시 마감하기" : "다시 열기"}
      </Button>
    </form>
  );
}
