import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 기준선: 1.6.2 측정값(24.77·52.13·26.61·24.77, 화면은 E2E가 맡음) 아래로 내려가면 실패
  ...coverage({ global: { statements: 24.7, branches: 52.1, functions: 26.6, lines: 24.7 } }),
  watchman: false,
  testEnvironment: "<rootDir>/jest.environment.mjs",
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", { jsc: { transform: { react: { runtime: "automatic" } } } }],
  },
  moduleNameMapper: {
    "\\.(scss|css)$": "identity-obj-proxy",
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.ts", "<rootDir>/src/**/*.test.tsx"],
};
