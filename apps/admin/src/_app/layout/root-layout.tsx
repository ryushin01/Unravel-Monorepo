// 백오피스의 모든 화면을 감싸는 최상위 레이아웃입니다. 본문 바로가기, 데모 안내, 위쪽 노치 메뉴, 본문 자리, 바닥글, 아래쪽 독을 그립니다.
// 공용 전역 스타일을 먼저 불러오고,
import "@unravel/ui/styles/global.scss";
// 그 위에 백오피스 전용 테마(밝은 Flyshare 풍)를 덮어씁니다. 공용 컴포넌트의 색·모양은 CSS 변수(--u-*)라서 값만 바꾸면 됩니다.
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

// 운영 주소입니다. OG 이미지 같은 절대 주소의 기준이 됩니다. 환경 변수가 없으면 공개 데모 주소를 씁니다.
const siteUrl = process.env.NEXT_PUBLIC_ADMIN_URL ?? "https://unravel-admin-ryushin01.pages.dev";

// 모든 화면의 기본 머리말 정보입니다.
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
  // 화면이 title: "문제 관리"를 내보내면 "문제 관리 · Unravel 백오피스"가 됩니다.
  title: { default: "Unravel 백오피스", template: "%s · Unravel 백오피스" },
  description: "Unravel 운영자용 백오피스: 문제·해설 관리, 사용자, 제출 기록",
  // 운영자 전용이라 검색 결과에 나오지 않게 합니다(noindex, nofollow).
  robots: { index: false, follow: false },
};

// 밝은 화면이라는 표시와 모바일 브라우저 주소창 색입니다.
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

// children 자리에 각 주소의 화면이 들어옵니다.
export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {/* 본문 바로가기 링크입니다. 키보드 사용자가 Tab을 한 번 누르면 나타나 메뉴를 건너뛸 수 있습니다. */}
        <a href="#main" className="skipLink">
          본문 바로가기
        </a>
        {/* 데모 모드일 때만 안내 띠와 "데모 데이터 초기화" 버튼을 보여 줍니다. */}
        {isDemo ? (
          <DemoBanner action={<ResetDemoButton />}>
            {/* 정적 데모(브라우저 저장)와 서버 데모(서버 메모리)는 데이터가 있는 곳이 달라 문구가 다릅니다. */}
            {isStaticDemo
              ? "공개 데모 백오피스입니다. 문제를 고치거나 공개로 바꿔 볼 수 있으며, 데이터는 이 브라우저 안(IndexedDB)에만 저장되어 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다. 유저 웹과 데이터는 따로 둡니다."
              : "공개 데모 백오피스입니다. 문제를 고치거나 공개로 바꿔 볼 수 있으며, 바꾼 내용은 서버가 다시 시작되거나 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다. 유저 웹과 데이터는 따로 둡니다."}
          </DemoBanner>
        ) : null}
        <AdminHeader />
        {/* tabIndex={-1}이라 Tab으로는 멈추지 않지만, 본문 바로가기 링크가 초점을 옮길 수 있습니다. */}
        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
        <AdminFooter />
        <AdminDock />
      </body>
    </html>
  );
}
