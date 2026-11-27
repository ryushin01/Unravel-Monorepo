import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 로직 계층(마크다운 파이프라인): 80% 미만이면 실패
  ...coverage({ global: { statements: 80, branches: 80, functions: 80, lines: 80 } }),
  watchman: false,
  testEnvironment: "node",
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", { jsc: { transform: { react: { runtime: "automatic" } } } }],
  },
  // server-only는 react-server 조건 밖에서 오류를 던지므로 테스트에서는 빈 모듈로 바꾼다.
  moduleNameMapper: { "^server-only$": "<rootDir>/test/server-only-stub.cjs" },
  testMatch: ["<rootDir>/src/**/*.test.ts", "<rootDir>/src/**/*.test.tsx"],
  testTimeout: 30_000,
};
