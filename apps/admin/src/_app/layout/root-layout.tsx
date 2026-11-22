import "@unravel/ui/styles/global.scss";
import { DemoBanner } from "@unravel/ui";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ResetDemoButton } from "@/features/demo-reset";
import { isDemo } from "@/shared/config";
import { AdminHeader } from "@/widgets/admin-header";
import styles from "./root.module.scss";

export const metadata: Metadata = {
  title: { default: "Unravel 백오피스", template: "%s · Unravel 백오피스" },
  description: "Unravel 운영자용 백오피스: 문제·해설 관리, 사용자, 제출 기록",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#050303", colorScheme: "dark" };

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a href="#main" className="skipLink">
          본문 바로가기
        </a>
        {isDemo ? (
          <DemoBanner action={<ResetDemoButton />}>
            공개 데모 백오피스입니다. 문제를 고치거나 공개로 바꿔 볼 수 있으며, 바꾼 내용은 서버가
            다시 시작되거나 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다. 유저 웹과 데이터는
            따로 둡니다.
          </DemoBanner>
        ) : null}
        <AdminHeader />
        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </body>
    </html>
  );
}
