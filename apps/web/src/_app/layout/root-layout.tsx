// 모든 화면을 감싸는 최상위 레이아웃입니다. <html>과 <body>, 본문 바로가기, 데모 안내, 머리말, 본문 자리, 꼬리말을 그립니다.
// 전역 스타일(글꼴, 색 변수, 기본 요소 모양)을 한 번만 불러옵니다.
import "@unravel/ui/styles/global.scss";
import { DemoBanner } from "@unravel/ui";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ResetDemoButton } from "@/features/demo-reset";
import {
  feedPath,
  feedTitle,
  isDemo,
  isStaticDemo,
  siteDescription,
  siteName,
  siteTitle,
  siteUrl,
} from "@/shared/config";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";
import { Providers } from "../query/query-provider";
import styles from "./root.module.scss";

// 모든 화면의 기본 머리말 정보입니다. 화면마다 metadata를 따로 내보내면 그 값이 여기에 덮어써집니다.
export const metadata: Metadata = {
  // 상대 주소(/problems 등)를 완전한 주소로 바꿀 때 기준이 되는 사이트 주소입니다.
  metadataBase: new URL(siteUrl),
  // 메신저·SNS에 링크를 붙였을 때 보이는 미리보기 정보(Open Graph)입니다.
  openGraph: {
    type: "website",
    siteName,
    locale: "ko_KR",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: { card: "summary_large_image" },
  // 화면이 title: "문제"를 내보내면 template의 %s 자리에 들어가 "문제 · Unravel"이 됩니다.
  title: { default: siteTitle, template: "%s · Unravel" },
  description: siteDescription,
  // 브라우저와 구독 프로그램이 RSS 피드 주소를 찾을 수 있게 <link rel="alternate">를 넣습니다.
  // 화면이 alternates를 따로 정하면 이 값을 통째로 덮어쓰므로, 그런 화면은 pageAlternates()로 같은 피드 링크를 다시 넣습니다.
  alternates: { types: { "application/rss+xml": [{ url: feedPath, title: feedTitle }] } },
};

// 모바일 브라우저의 주소창 색과 "이 사이트는 어두운 화면"이라는 표시입니다.
export const viewport: Viewport = { themeColor: "#050303", colorScheme: "dark" };

// children 자리에 각 주소의 화면이 들어옵니다.
export function RootLayout({ children }: { children: ReactNode }) {
  return (
    // lang="ko"는 화면 읽기 프로그램이 한국어 발음으로 읽게 하고, 브라우저의 번역 제안에도 쓰입니다.
    <html lang="ko">
      <body>
        {/* 본문 바로가기 링크입니다. 키보드 사용자가 Tab을 한 번 누르면 나타나고, 누르면 메뉴를 건너뛰어 본문(#main)으로 갑니다. */}
        <a href="#main" className="skipLink">
          본문 바로가기
        </a>
        {/* Providers는 TanStack Query 같은 "앱 전체가 함께 쓰는 것"을 아래 화면에 내려 줍니다. */}
        <Providers>
          {/* 데모 모드일 때만 맨 위에 안내 띠와 "데모 데이터 초기화" 버튼을 보여 줍니다. */}
          {isDemo ? (
            <DemoBanner action={<ResetDemoButton />}>
              {/* 정적 데모(브라우저 저장)와 서버 데모(서버 메모리)는 데이터가 있는 곳이 달라 안내 문구도 다릅니다. */}
              {isStaticDemo
                ? "공개 데모입니다. 데이터는 이 브라우저 안(IndexedDB)에만 저장되어 다른 사람과 섞이지 않으며, ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다."
                : "공개 데모입니다. 데이터는 서버 메모리에 있어 바꾼 내용은 서버가 다시 시작되거나 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다."}
            </DemoBanner>
          ) : null}
          <SiteHeader />
          {/* tabIndex={-1}은 "Tab으로는 멈추지 않지만 코드나 링크로는 초점을 받을 수 있게" 합니다. 본문 바로가기가 여기로 초점을 옮깁니다. */}
          <main id="main" tabIndex={-1} className={styles.main}>
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
