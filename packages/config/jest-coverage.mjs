// Jest 내장 커버리지(V8) 공통 설정. 각 패키지 jest.config.mjs가 `...coverage({ ... })`로 쓴다.
// - 로직 계층(채점·마크다운 파이프라인·도메인·게이트웨이)은 80%를 밑돌면 실패한다.
// - 그 밖의 패키지는 1.6.2에서 잰 값을 기준선으로 두어 그 아래로 내려가면 실패한다(올리는 것은 자유).
// - json-summary는 CI가 $GITHUB_STEP_SUMMARY 표(scripts/coverage-summary.mjs)를 만들 때 읽는다.

/**
 * @param {{ global?: Record<string, number>, files?: Record<string, Record<string, number>>, exclude?: string[] }} options
 * @returns {import('jest').Config}
 */
export function coverage({ global, files = {}, exclude = [] } = {}) {
  return {
    collectCoverage: true,
    coverageProvider: "v8",
    collectCoverageFrom: [
      "src/**/*.{ts,tsx}",
      "!src/**/*.test.{ts,tsx}",
      "!src/**/*.stories.{ts,tsx}",
      "!src/**/*.generated.ts",
      "!src/**/*.d.ts",
      ...exclude.map((pattern) => `!${pattern}`),
    ],
    coverageReporters: ["text-summary", "json-summary"],
    coverageThreshold: { ...(global ? { global } : {}), ...files },
  };
}
