import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 서비스·시드·게이트웨이
  ...coverage({
    // 게이트웨이 네 파일은 파일마다 80 이상, 나머지(서비스·시드)는 1.6.2 측정값을 기준선으로 둔다.
    // Jest는 파일별 기준을 둔 파일을 global 계산에서 뺀다(측정값 99.0·83.58·86.31·99.0).
    global: { statements: 98.9, branches: 83.5, functions: 86.3, lines: 98.9 },
    files: {
      "./src/gateway.ts": { statements: 80, branches: 80, functions: 80, lines: 80 },
      "./src/http-gateway.ts": { statements: 80, branches: 80, functions: 80, lines: 80 },
      "./src/resilient-gateway.ts": { statements: 80, branches: 80, functions: 80, lines: 80 },
      "./src/env-gateway.ts": { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  }),
  watchman: false,
  testEnvironment: "node",
  transform: { "^.+\\.(t|j)sx?$": ["@swc/jest"] },
  testMatch: ["<rootDir>/src/**/*.test.ts"],
  testTimeout: 30_000,
};
