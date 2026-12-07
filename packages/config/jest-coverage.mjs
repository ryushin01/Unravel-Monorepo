// Jest 내장 커버리지(V8)의 공통 설정입니다. 각 패키지의 jest.config.mjs가 `...coverage({ ... })`로 펼쳐 씁니다.
// - 로직 계층(채점·마크다운 파이프라인·도메인·게이트웨이)은 80%를 밑돌면 실패합니다.
// - 그 밖의 패키지는 1.6.2에서 잰 값을 기준선으로 두어, 그 아래로 내려가면 실패합니다(올리는 것은 자유, 내리지는 않습니다).
// - json-summary는 CI가 요약 표(scripts/coverage-summary.mjs)를 만들 때 읽습니다.

// global은 패키지 전체의 기준, files는 파일·폴더별 기준, exclude는 재지 않을 파일입니다.
/**
 * @param {{ global?: Record<string, number>, files?: Record<string, Record<string, number>>, exclude?: string[] }} options
 * @returns {import('jest').Config}
 */
export function coverage({ global, files = {}, exclude = [] } = {}) {
  return {
    collectCoverage: true,
    // Node 내장(V8) 방식으로 잽니다. 코드를 바꿔 넣지 않아 빠릅니다.
    coverageProvider: "v8",
    // 소스만 잽니다. 테스트·스토리·자동 생성 파일·타입 선언은 뺍니다.
    collectCoverageFrom: [
      "src/**/*.{ts,tsx}",
      "!src/**/*.test.{ts,tsx}",
      "!src/**/*.stories.{ts,tsx}",
      "!src/**/*.generated.ts",
      "!src/**/*.d.ts",
      ...exclude.map((pattern) => `!${pattern}`),
    ],
    // 터미널에는 짧은 요약을, 파일로는 JSON 요약을 남깁니다.
    coverageReporters: ["text-summary", "json-summary"],
    // 기준을 밑돌면 테스트가 실패합니다.
    coverageThreshold: { ...(global ? { global } : {}), ...files },
  };
}
