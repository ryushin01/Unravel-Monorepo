import "@unravel/ui/styles/global.scss";
import "../styles/flyshare-theme.scss";
import { DemoBanner } from "@unravel/ui";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ResetDemoButton } from "@/features/demo-reset";
import { isDemo, isStaticDemo } from "@/shared/config";
import { AdminDock } from "@/widgets/admin-dock";
import { AdminFooter } from "@/widgets/admin-footer";
import { AdminHeader } from "@/widgets/admin-header";
import styles from "./root.module.scss";

/** 운영 주소. OG 이미지 같은 절대 주소의 기준이 된다(배포 환경 변수가 없으면 공개 데모 주소). */
const siteUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? "https://unravel-admin-ryushin01.pages.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    siteName: "Unravel 백오피스",
    locale: "ko_KR",
    title: "Unravel 백오피스",
    description: "Unravel 운영자용 백오피스: 문제·해설 관리, 사용자, 제출 기록",
  },
  twitter: { card: "summary_large_image" },
  title: { default: "Unravel 백오피스", template: "%s · Unravel 백오피스" },
  description: "Unravel 운영자용 백오피스: 문제·해설 관리, 사용자, 제출 기록",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a href="#main" className="skipLink">
          본문 바로가기
        </a>
        {isDemo ? (
          <DemoBanner action={<ResetDemoButton />}>
            {isStaticDemo
              ? "공개 데모 백오피스입니다. 문제를 고치거나 공개로 바꿔 볼 수 있으며, 데이터는 이 브라우저 안(IndexedDB)에만 저장되어 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다. 유저 웹과 데이터는 따로 둡니다."
              : "공개 데모 백오피스입니다. 문제를 고치거나 공개로 바꿔 볼 수 있으며, 바꾼 내용은 서버가 다시 시작되거나 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다. 유저 웹과 데이터는 따로 둡니다."}
          </DemoBanner>
        ) : null}
        <AdminHeader />
        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
        <AdminFooter />
        <AdminDock />
      </body>
    </html>
  );
}
