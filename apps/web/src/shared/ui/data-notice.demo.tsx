// 정적 데모 빌드에서 data-notice.tsx 대신 쓰이는 파일입니다.
import { StatusMessage } from "@unravel/ui";

// 데이터가 처음부터 브라우저 안의 시드라 "대체 중" 안내가 없습니다. 빈 상자만 그려 화면 구조를 서버 빌드와 같게 둡니다.
export function DataNotice() {
  return <StatusMessage>{null}</StatusMessage>;
}
