import createBundleAnalyzer from "@next/bundle-analyzer";
import {
  STORYBOOK_HEADER_SOURCE,
  securityHeaders,
  storybookHeaders,
  WEB_PAGE_HEADER_SOURCE,
} from "@unravel/config/security-headers";
import type { NextConfig } from "next";

// `ANALYZE=true`일 때만 켜진다(yarn analyze:web). 평소 빌드 결과는 그대로다.
const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
  // next dev가 저장소에 AI 에이전트용 영어 안내 블록(AGENTS.md)을 만들지 않게 한다. 안내는 AGENTS.md에 한국어로 직접 쓴다.
  agentRules: false,
  // 워크스페이스 패키지는 TS·Sass 원본이라 Next.js가 함께 변환한다.
  transpilePackages: [
    "@unravel/ui",
    "@unravel/domain",
    "@unravel/judge",
    "@unravel/core",
    "@unravel/markdown",
  ],
  // PGlite는 자기 WASM·데이터 파일을 패키지 폴더에서 읽으므로 번들하지 않고 Node가 직접 불러오게 한다.
  serverExternalPackages: ["@electric-sql/pglite"],
  headers: async () => [
    { source: WEB_PAGE_HEADER_SOURCE, headers: securityHeaders() },
    { source: STORYBOOK_HEADER_SOURCE, headers: storybookHeaders() },
  ],
};

export default withBundleAnalyzer(nextConfig);
