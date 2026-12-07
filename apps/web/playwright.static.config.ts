import { defineConfig, devices } from "@playwright/test";

// 정적 데모(Cloudflare Pages) 배포본 E2E. 서버 없이 브라우저 안의 PGlite로 도는 화면 흐름을 확인한다.
// 기본은 운영 주소이고, 로컬 확인은 `wrangler pages dev out`으로 띄운 주소를 STATIC_WEB_URL·STATIC_ADMIN_URL로 넘긴다.
export default defineConfig({
  testDir: "./e2e-static",
  // 같은 운영 주소를 여러 테스트가 동시에 두드리지 않게 차례로 돌립니다.
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  // 브라우저 PGlite가 처음 시드를 넣는 데 시간이 걸려 제한 시간을 넉넉히 둡니다.
  timeout: 120_000,
  expect: { timeout: 30_000 },
  use: { trace: "retain-on-failure", locale: "ko-KR", ...devices["Desktop Chrome"] },
});
