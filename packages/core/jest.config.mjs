/** @type {import('jest').Config} */
export default {
  watchman: false,
  testEnvironment: "node",
  transform: { "^.+\\.(t|j)sx?$": ["@swc/jest"] },
  testMatch: ["<rootDir>/src/**/*.test.ts"],
  testTimeout: 30_000,
};
