// API·DB에 닿지 못해 내장 시드 데이터로 보여 줄 때의 안내입니다.
import { StatusMessage } from "@unravel/ui";
import { isDataFallback } from "../api/index.server";

// async 서버 컴포넌트라 안에서 바로 await로 확인할 수 있습니다.
export async function DataNotice() {
  const fallback = await isDataFallback();
  return (
    // StatusMessage는 role="status" 자리입니다. 내용이 없어도 자리는 그려 둡니다.
    <StatusMessage>
      {fallback
        ? "오프라인 데이터로 표시 중입니다. API·데이터베이스에 닿지 않아 내장 시드 데이터를 보여 주며, 지금 바꾼 내용은 서버에 저장되지 않아 연결이 돌아오거나 서버가 다시 시작되면 사라집니다."
        : null}
    </StatusMessage>
  );
}
