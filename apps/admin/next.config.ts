// 백오피스의 Next.js 설정입니다. 유저 웹과 같은 구조이고, Storybook이 없어 헤더 규칙이 하나입니다.
import createBundleAnalyzer from "@next/bundle-analyzer";
import { PAGE_HEADER_SOURCE, securityHeaders } from "@unravel/config/security-headers";
import type { NextConfig } from "next";

// 번들 분석 도구입니다. ANALYZE=true일 때만 켜집니다(yarn analyze:admin).
const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

// 정적 데모(브라우저 데모)인지입니다. NEXT_PUBLIC_STATIC_DEMO=1이면 서버 없이 out/ 폴더로 내보냅니다.
const staticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";

// 정적 데모일 때만 더하는 설정입니다: 파일로 내보내기, *.demo.tsx 라우트만 고르기, x.demo.ts를 x.ts 대신 가져오기.
const staticDemoConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  pageExtensions: ["demo.tsx", "demo.ts"],
  turbopack: {
    resolveExtensions: [".demo.tsx", ".demo.ts", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
    resolveAlias: { "@unravel/markdown": "../../packages/markdown/src/index.demo.ts" },
  },
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  cacheComponents: !staticDemo,
  partialPrefetching: !staticDemo,
  ...(staticDemo ? staticDemoConfig : {}),
  // next dev가 저장소에 AI 에이전트용 영어 안내 블록(AGENTS.md)을 만들지 않게 합니다.
  agentRules: false,
  // 워크스페이스 패키지는 TS·Sass 원본 그대로라 Next.js가 함께 변환해야 합니다.
  transpilePackages: [
    "@unravel/app",
    "@unravel/ui",
    "@unravel/domain",
    "@unravel/judge",
    "@unravel/core",
    "@unravel/markdown",
  ],
  // PGlite는 번들하지 않고 Node가 직접 불러오게 합니다.
  serverExternalPackages: ["@electric-sql/pglite"],
  // 보안 헤더입니다. 정적 데모는 out/_headers에 따로 둡니다.
  headers: staticDemo
    ? undefined
    : async () => [{ source: PAGE_HEADER_SOURCE, headers: securityHeaders() }],
};

export default withBundleAnalyzer(nextConfig);
