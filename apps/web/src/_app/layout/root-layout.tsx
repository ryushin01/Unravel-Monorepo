import "@unravel/ui/styles/global.scss";
import { DemoBanner } from "@unravel/ui";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { ResetDemoButton } from "@/features/demo-reset";
import { isDemo } from "@/shared/config";
import { SiteFooter } from "@/widgets/site-footer";
import { SiteHeader } from "@/widgets/site-header";
import { Providers } from "../query/query-provider";
import styles from "./root.module.scss";

/** 운영 주소. OG 이미지 같은 절대 주소의 기준이 된다(배포 환경 변수가 없으면 공개 데모 주소). */
const siteUrl = process.env.NEXT_PUBLIC_WEB_URL ?? "https://unravel-web-ryushin01.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: "website",
    siteName: "Unravel",
    locale: "ko_KR",
    title: "Unravel — 엉킨 문제를 한 단계씩",
    description:
      "알고리즘 문제를 브라우저에서 풀고, 단계별 텍스트 해설로 한 가닥씩 풀어내는 학습·코딩 테스트 서비스",
  },
  twitter: { card: "summary_large_image" },
  title: { default: "Unravel — 엉킨 문제를 한 단계씩", template: "%s · Unravel" },
  description:
    "알고리즘 문제를 브라우저에서 풀고, 단계별 텍스트 해설로 한 가닥씩 풀어내는 학습·코딩 테스트 서비스",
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
              공개 데모입니다. 데이터는 서버 메모리에 있어 바꾼 내용은 서버가 다시 시작되거나 ‘데모
              데이터 초기화’를 누르면 처음 상태로 돌아갑니다.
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
