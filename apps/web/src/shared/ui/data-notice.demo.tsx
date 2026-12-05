import { StatusMessage } from "@unravel/ui";

/** 정적 데모 빌드에서 data-notice.tsx 대신 쓰인다. 데이터가 처음부터 브라우저 안의 시드라 대체 안내가 없다. */
export function DataNotice() {
  return <StatusMessage>{null}</StatusMessage>;
}
