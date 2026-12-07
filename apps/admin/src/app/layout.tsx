// 백오피스의 모든 화면을 감싸는 최상위 레이아웃입니다. 실제 코드는 _app 층에 있고, app 폴더의 파일은 다시 내보내기만 합니다(FSD 규칙).
import type { ReactNode } from "react";
import { RootLayout } from "@/_app";

// 모든 화면에 공통으로 들어갈 <title> 기본값과 화면 색 설정입니다.
export { metadata, viewport } from "@/_app";

// children 자리에 각 주소의 화면이 들어옵니다.
export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
