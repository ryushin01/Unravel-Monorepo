// 유저 웹의 Next.js 설정입니다. 서버 빌드와 정적 데모 빌드(Cloudflare Pages)를 한 파일에서 다룹니다.
import createBundleAnalyzer from "@next/bundle-analyzer";
import {
  STORYBOOK_HEADER_SOURCE,
  securityHeaders,
  storybookHeaders,
  WEB_PAGE_HEADER_SOURCE,
} from "@unravel/config/security-headers";
import type { NextConfig } from "next";

// 번들 분석 도구입니다. ANALYZE=true일 때만 켜집니다(yarn analyze:web). 평소 빌드 결과는 그대로입니다.
const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

// 정적 데모(브라우저 데모)인지입니다. NEXT_PUBLIC_STATIC_DEMO=1이면 서버 없이 out/ 폴더로 내보냅니다.
const staticDemo = process.env.NEXT_PUBLIC_STATIC_DEMO === "1";

// 정적 데모일 때만 더하는 설정입니다.
const staticDemoConfig: NextConfig = {
  // "export"는 서버 없이 HTML·JS 파일만 만드는 빌드입니다.
  output: "export",
  // 주소 끝에 /를 붙여 /problems/index.html 모양으로 만듭니다(정적 호스팅이 폴더로 찾습니다).
  trailingSlash: true,
  // 라우트 파일은 *.demo.tsx·*.demo.ts만 고릅니다. 서버 빌드의 라우트 파일(page.tsx)은 건드리지 않습니다.
  pageExtensions: ["demo.tsx", "demo.ts"],
  turbopack: {
    // 가져올 때 x.demo.ts가 있으면 x.ts 대신 그것을 씁니다. 서버 액션·쿠키·서버 DB 대신 브라우저 PGlite를 부르는 모듈이 이렇게 바꿔 끼워집니다.
    resolveExtensions: [".demo.tsx", ".demo.ts", ".tsx", ".ts", ".jsx", ".js", ".mjs", ".json"],
    // 마크다운 파이프라인을 브라우저에서 돌립니다("server-only" 표시가 없는 진입점으로 연결).
    resolveAlias: { "@unravel/markdown": "../../packages/markdown/src/index.demo.ts" },
  },
};

const nextConfig: NextConfig = {
  // "X-Powered-By: Next.js" 헤더를 끕니다.
  poweredByHeader: false,
  // React Compiler를 켭니다. 다시 그릴 필요가 없는 부분을 자동으로 건너뛰므로, 성능만을 위한 useMemo·useCallback·memo를 손으로 쓰지 않습니다.
  reactCompiler: true,
  // Cache Components("use cache")와 부분 미리 불러오기는 서버가 있어야 하므로 정적 데모에서는 끕니다.
  cacheComponents: !staticDemo,
  partialPrefetching: !staticDemo,
  // 정적 데모일 때만 위 설정을 펼쳐 넣습니다.
  ...(staticDemo ? staticDemoConfig : {}),
  // next dev가 저장소에 AI 에이전트용 영어 안내 블록(AGENTS.md)을 만들지 않게 합니다. 안내는 AGENTS.md에 한국어로 직접 씁니다.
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
  // PGlite는 자기 WASM·데이터 파일을 패키지 폴더에서 읽으므로, 번들하지 않고 Node가 직접 불러오게 합니다.
  serverExternalPackages: ["@electric-sql/pglite"],
  // 보안 헤더입니다. 정적 데모는 응답 헤더를 next.config가 아니라 빌드 뒤 만드는 out/_headers(scripts/pages-files.mjs)에 둡니다.
  headers: staticDemo
    ? undefined
    : async () => [
        // 일반 화면과 Storybook에 서로 다른 헤더를 붙입니다(Storybook은 같은 출처 iframe을 써야 합니다).
        { source: WEB_PAGE_HEADER_SOURCE, headers: securityHeaders() },
        { source: STORYBOOK_HEADER_SOURCE, headers: storybookHeaders() },
      ],
};

export default withBundleAnalyzer(nextConfig);
