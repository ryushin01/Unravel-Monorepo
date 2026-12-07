// 정적 데모 빌드에서 쓰이는 최상위 레이아웃입니다. 내용은 layout.tsx와 같습니다.
import type { ReactNode } from "react";
import { RootLayout } from "@/_app";

// 모든 화면에 공통으로 들어갈 <title> 기본값과 화면 색 설정입니다.
export { metadata, viewport } from "@/_app";

// 레이아웃은 모든 화면을 감싸는 틀입니다. children 자리에 각 화면이 들어옵니다.
export default function Layout({ children }: { children: ReactNode }) {
  return <RootLayout>{children}</RootLayout>;
}
