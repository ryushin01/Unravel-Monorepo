import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 기준선: 1.6.2 측정값(74.24·88.57·54.34·74.24) 아래로 내려가면 실패
  ...coverage({ global: { statements: 74.2, branches: 88.5, functions: 54.3, lines: 74.2 } }),
  watchman: false,
  testEnvironment: "node",
  transform: {
    "^.+\\.(t|j)sx?$": [
      "@swc/jest",
      {
        jsc: {
          parser: { syntax: "typescript", decorators: true },
          transform: { legacyDecorator: true, decoratorMetadata: false },
        },
      },
    ],
  },
  testMatch: ["<rootDir>/test/**/*.test.ts"],
  testTimeout: 30_000,
};
