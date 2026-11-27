import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 기준선: 1.6.2 측정값(45.44·76.66·73.68·45.44) 아래로 내려가면 실패
  ...coverage({ global: { statements: 45.4, branches: 76.6, functions: 73.6, lines: 45.4 } }),
  watchman: false,
  testEnvironment: "jsdom",
  transform: {
    "^.+\\.(t|j)sx?$": ["@swc/jest", { jsc: { transform: { react: { runtime: "automatic" } } } }],
  },
  moduleNameMapper: {
    "\\.(scss|css)$": "identity-obj-proxy",
    "\\.svg$": "<rootDir>/jest.file-stub.cjs",
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: ["<rootDir>/src/**/*.test.tsx", "<rootDir>/src/**/*.test.ts"],
};
