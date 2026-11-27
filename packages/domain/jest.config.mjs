import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 로직 계층(도메인): 80% 미만이면 실패
  ...coverage({ global: { statements: 80, branches: 80, functions: 80, lines: 80 } }),
  watchman: false,
  testEnvironment: "node",
  transform: { "^.+\\.(t|j)sx?$": ["@swc/jest"] },
  testMatch: ["<rootDir>/src/**/*.test.ts"],
};
