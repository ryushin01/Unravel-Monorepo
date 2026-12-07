// 코딩 테스트를 마감하거나 다시 여는 버튼입니다.
import { Button } from "@unravel/ui";
import { setStatusAction } from "../api/status-actions";

export function StatusToggle({ id, status }: { id: string; status: "open" | "closed" }) {
  return (
    <form action={setStatusAction}>
      {/* 숨은 입력칸으로 "어느 테스트를", "어떤 상태로" 바꿀지를 보냅니다. 지금이 open이면 closed로, 아니면 open으로 보냅니다. */}
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status === "open" ? "closed" : "open"} />
      {/* 마감은 되돌릴 수는 있지만 지원자에게 영향이 크므로 위험 색(danger)으로 보입니다. */}
      <Button type="submit" variant={status === "open" ? "danger" : "ghost"} size="small">
        {status === "open" ? "응시 마감하기" : "다시 열기"}
      </Button>
    </form>
  );
}
