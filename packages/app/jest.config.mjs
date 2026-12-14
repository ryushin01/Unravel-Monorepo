import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 기준선: 처음 측정값(97.14·100·88.88·97.14) 아래로 내려가면 실패
  ...coverage({ global: { statements: 97.1, branches: 100, functions: 88.8, lines: 97.1 } }),
  watchman: false,
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", { jsc: { transform: { react: { runtime: "automatic" } } } }],
  },
  moduleNameMapper: { "\\.(scss|css)$": "identity-obj-proxy" },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.tsx", "<rootDir>/src/**/*.test.ts"],
};
