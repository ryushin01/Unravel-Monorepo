import { defineConfig, devices } from "@playwright/test";

import { PORTS } from "./e2e/ports";

// 웹·백오피스를 프로덕션 빌드로 띄워 검사한다(먼저 yarn build, 데모 모드 빌드: NEXT_PUBLIC_DEMO=1).
// 포트는 e2e/ports.ts가 정한다(기본 3410~3413, E2E_PORT로 첫 포트를 바꿈). 뒤의 둘은 데이터 원본에 닿지 않는 서버다.
const { web, admin, webFallback, adminFallback } = PORTS;
// 아무것도 듣지 않는 포트(9)라 연결이 곧바로 실패하는 주소입니다. "API가 죽은 상황"을 흉내 냅니다.
const unreachable = "http://127.0.0.1:9";

// 시각 회귀(visual.spec.ts)는 글꼴 렌더링이 같은 Linux(CI)에서만 돈다. CI는 VISUAL_UPDATE=missing으로 돌아
// 기준 이미지가 있는 화면은 비교하고, 없는 화면만 새로 만들어 아티팩트로 올린다.
const linux = process.platform === "linux";
const visualUpdate = process.env.VISUAL_UPDATE === "missing" ? "missing" : "none";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // CI에서는 test.only가 남아 있으면 실패시켜, 일부만 돌고 통과하는 일을 막습니다.
  forbidOnly: Boolean(process.env.CI),
  // CI에서만 한 번 다시 시도해 일시적인 흔들림을 걸러 냅니다.
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  // 기본 주소는 유저 웹, 실패한 테스트만 기록(trace)을 남기고, 한국어 환경으로 엽니다.
  use: { baseURL: `http://localhost:${web}`, trace: "retain-on-failure", locale: "ko-KR" },
  // 기준 이미지는 운영체제 이름 없이 프로젝트별 폴더에 둔다(Linux 기준만 있음).
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  updateSnapshots: visualUpdate,
  expect: {
    // 화면 비교 때 애니메이션·커서를 멈추고, 픽셀 1%까지의 차이는 봐 줍니다.
    toHaveScreenshot: { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 },
  },
  projects: [
    {
      // 기본 흐름·axe 검사(데스크톱)입니다. 다른 프로젝트가 맡는 파일은 뺍니다.
      name: "e2e",
      testIgnore: ["offline.spec.ts", "storybook.spec.ts", "visual.spec.ts"],
      use: { ...devices["Desktop Chrome"] },
    },
    // 좁은 화면 검사는 휴대폰(Pixel 7) 크기로 돌립니다.
    { name: "mobile", testMatch: ["responsive.spec.ts"], use: { ...devices["Pixel 7"] } },
    { name: "offline", testMatch: ["offline.spec.ts"], use: { ...devices["Desktop Chrome"] } },
    {
      // 모든 스토리 axe 검사는 움직임 줄이기를 켜고 돌려 애니메이션 중간 상태를 피합니다.
      name: "storybook",
      testMatch: ["storybook.spec.ts"],
      use: { ...devices["Desktop Chrome"], contextOptions: { reducedMotion: "reduce" } },
    },
    // 시각 회귀 프로젝트는 Linux에서만 더합니다.
    ...(linux
      ? [
          {
            name: "visual-desktop",
            testMatch: ["visual.spec.ts"],
            use: {
              ...devices["Desktop Chrome"],
              contextOptions: { reducedMotion: "reduce" as const },
            },
          },
          {
            name: "visual-mobile",
            testMatch: ["visual.spec.ts"],
            use: { ...devices["Pixel 7"], contextOptions: { reducedMotion: "reduce" as const } },
          },
        ]
      : []),
  ],
  // 검사 전에 띄울 프로덕션 서버 네 개입니다. 이미 떠 있는 서버를 다시 쓰지 않아 늘 새 빌드로 검사합니다.
  webServer: [
    {
      command: `yarn next start -p ${web}`,
      port: web,
      reuseExistingServer: false,
      env: { NEXT_PUBLIC_DEMO: "1" },
    },
    {
      command: `yarn next start -p ${admin}`,
      cwd: "../admin",
      port: admin,
      reuseExistingServer: false,
      env: { NEXT_PUBLIC_DEMO: "1" },
    },
    {
      command: `yarn next start -p ${webFallback}`,
      port: webFallback,
      reuseExistingServer: false,
      // API에 닿지 않는 웹: 메모리 시드로 대신하고 안내를 띄우는지 봅니다.
      env: { NEXT_PUBLIC_DEMO: "1", API_URL: unreachable },
    },
    {
      command: `yarn next start -p ${adminFallback}`,
      cwd: "../admin",
      port: adminFallback,
      reuseExistingServer: false,
      // DB에 닿지 않는 백오피스: 열리지 않는 주소의 DB로 대체 동작을 봅니다.
      env: { NEXT_PUBLIC_DEMO: "1", DATABASE_URL: `postgres://unravel:none@127.0.0.1:9/unravel` },
    },
  ],
});
