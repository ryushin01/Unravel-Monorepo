// "오프라인 데이터로 표시 중" 안내입니다. 서버 컴포넌트라 await로 연결 상태를 바로 확인할 수 있습니다.
import { StatusMessage } from "@unravel/ui";
import { isDataFallback } from "../api/index.server";

// API·DB에 닿지 않아 내장 시드 데이터로 보여 줄 때만 문구가 나옵니다.
export async function DataNotice() {
  // 지금 대체 데이터로 답하는 중인지 묻습니다.
  const fallback = await isDataFallback();
  return (
    // StatusMessage는 role="status"인 상자입니다. 문구가 없을 때도 상자는 그려 둡니다.
    // 화면 읽기 프로그램은 "처음부터 있던 상자의 내용이 바뀔 때"만 읽어 주기 때문입니다.
    <StatusMessage>
      {fallback
        ? "오프라인 데이터로 표시 중입니다. API·데이터베이스에 닿지 않아 내장 시드 데이터를 보여 주며, 지금 바꾼 내용은 서버에 저장되지 않아 연결이 돌아오거나 서버가 다시 시작되면 사라집니다."
        : null}
    </StatusMessage>
  );
}
