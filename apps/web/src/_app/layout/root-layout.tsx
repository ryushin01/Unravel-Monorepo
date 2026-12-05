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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    siteName,
    locale: "ko_KR",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: { card: "summary_large_image" },
  title: { default: siteTitle, template: "%s · Unravel" },
  description: siteDescription,
  // 페이지가 alternates를 따로 정하면 이 값을 덮어쓰므로, 그런 페이지는 pageAlternates()로 같은 피드 링크를 넣는다.
  alternates: { types: { "application/rss+xml": [{ url: feedPath, title: feedTitle }] } },
};

export const viewport: Viewport = { themeColor: "#050303", colorScheme: "dark" };

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a href="#main" className="skipLink">
          본문 바로가기
        </a>
        <Providers>
          {isDemo ? (
            <DemoBanner action={<ResetDemoButton />}>
              {isStaticDemo
                ? "공개 데모입니다. 데이터는 이 브라우저 안(IndexedDB)에만 저장되어 다른 사람과 섞이지 않으며, ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다."
                : "공개 데모입니다. 데이터는 서버 메모리에 있어 바꾼 내용은 서버가 다시 시작되거나 ‘데모 데이터 초기화’를 누르면 처음 상태로 돌아갑니다."}
            </DemoBanner>
          ) : null}
          <SiteHeader />
          <main id="main" tabIndex={-1} className={styles.main}>
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
