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

/**
 * 정적 데모(브라우저 데모, Cloudflare Pages). `NEXT_PUBLIC_STATIC_DEMO=1`이면 서버 없이 `out/`으로 내보낸다.
 * - 라우트는 `*.demo.tsx`·`*.demo.ts`만 고른다(pageExtensions). 서버 빌드의 라우트 파일은 그대로다.
 * - 가져오기는 `x.demo.ts`가 있으면 `x.ts` 대신 쓴다(resolveExtensions). 서버 액션·쿠키·서버 DB 대신 브라우저 PGlite를 부르는 모듈이 여기 있다.
 * - 응답 헤더는 next.config가 아니라 빌드 뒤 만드는 `out/_headers`(scripts/pages-files.mjs)에 둔다.
 */
const staticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";

const staticDemoConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  pageExtensions: ["demo.tsx", "demo.ts"],
  turbopack: {
    resolveExtensions: [".demo.tsx", ".demo.ts", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
    // 마크다운 파이프라인을 브라우저에서 돌린다(server-only 표시가 없는 진입점).
    resolveAlias: { "@unravel/markdown": "../../packages/markdown/src/index.demo.ts" },
  },
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactCompiler: true,
  cacheComponents: !staticDemo,
  partialPrefetching: !staticDemo,
  ...(staticDemo ? staticDemoConfig : {}),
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
  headers: staticDemo
    ? undefined
    : async () => [
        { source: WEB_PAGE_HEADER_SOURCE, headers: securityHeaders() },
        { source: STORYBOOK_HEADER_SOURCE, headers: storybookHeaders() },
      ],
};

export default withBundleAnalyzer(nextConfig);
