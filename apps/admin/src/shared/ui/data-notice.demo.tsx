// 정적 데모 빌드에서 data-notice.tsx 대신 연결되는 파일입니다.
import { StatusMessage } from "@unravel/ui";

// 데이터가 처음부터 브라우저 안의 시드라 "오프라인 데이터" 안내가 필요 없습니다. 서버 화면과 같은 구조가 되도록 빈 자리만 그립니다.
export function DataNotice() {
  return <StatusMessage>{null}</StatusMessage>;
}
