import fsd from "@feature-sliced/steiger-plugin";
import { defineConfig } from "steiger";

/** FSD 구조 검사 (yarn lint:fsd) */
export default defineConfig([
  ...fsd.configs.recommended,
  {
    // Next.js의 app·pages 폴더와 겹치지 않게 층 이름을 _app·_pages로 쓴다.
    rules: { "fsd/typo-in-layer-name": "off" },
  },
  {
    // Next.js 라우트 폴더는 FSD 층이 아니라 _pages를 다시 내보내기만 한다. 테스트는 공개 API 검사에서 뺀다.
    ignores: ["./src/app/**", "**/*.test.ts", "**/*.test.tsx"],
  },
]);
