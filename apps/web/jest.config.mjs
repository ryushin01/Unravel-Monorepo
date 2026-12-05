import { coverage } from "@unravel/config/jest-coverage";

/** @type {import('jest').Config} */
export default {
  // 기준선: 1.7.0 측정값(31.72·56.93·31.11·31.72, 화면은 E2E가 맡음) 아래로 내려가면 실패
  // 정적 데모 전용 연결 코드(*.demo.ts(x)·*-demo-page.tsx)는 서버 코드와 같은 본문을 브라우저에서 부르는 얇은 층이라
  // 단위 커버리지에서 빼고 e2e-static(정적 데모 배포본 E2E)이 확인한다.
  ...coverage({
    global: { statements: 31.6, branches: 56.8, functions: 31, lines: 31.6 },
    exclude: ["src/**/*.demo.{ts,tsx}", "src/**/*-demo-page.tsx"],
  }),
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
