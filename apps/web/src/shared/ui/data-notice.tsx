import { StatusMessage } from "@unravel/ui";
import { isDataFallback } from "../api/index.server";

/** API·DB에 닿지 않아 내장 시드 데이터로 보여 줄 때의 안내(role="status") */
export async function DataNotice() {
  const fallback = await isDataFallback();
  return (
    <StatusMessage>
      {fallback
        ? "오프라인 데이터로 표시 중입니다. API·데이터베이스에 닿지 않아 내장 시드 데이터를 보여 주며, 바꾼 내용은 서버가 다시 시작되면 사라집니다."
        : null}
    </StatusMessage>
  );
}
