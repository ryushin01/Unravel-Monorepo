import { defineConfig, devices } from "@playwright/test";

// 웹·백오피스를 프로덕션 빌드로 띄워 검사한다(먼저 yarn build, 데모 모드 빌드: NEXT_PUBLIC_DEMO=1).
// 3412·3413은 데이터 원본에 닿지 않는 서버로, 메모리 시드 대체와 안내를 검사한다.
const web = 3410;
const admin = 3411;
const webFallback = 3412;
const adminFallback = 3413;
const unreachable = "http://127.0.0.1:9";

// 시각 회귀(visual.spec.ts)는 글꼴 렌더링이 같은 Linux(CI)에서만 돈다. 기준 이미지가 없을 때 CI는
// VISUAL_UPDATE=missing으로 처음 이미지를 만들어 아티팩트로 올린다.
const linux = process.platform === "linux";
const visualUpdate = process.env.VISUAL_UPDATE === "missing" ? "missing" : "none";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // CI(ubuntu 4코어)는 기본값(코어의 절반, 2개)보다 하나 더 돌려 시간을 줄인다. 로컬은 기본값.
  workers: process.env.CI ? 3 : undefined,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  use: { baseURL: `http://localhost:${web}`, trace: "retain-on-failure", locale: "ko-KR" },
  // 기준 이미지는 운영체제 이름 없이 프로젝트별 폴더에 둔다(Linux 기준만 있음).
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  updateSnapshots: visualUpdate,
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 },
  },
  projects: [
    {
      name: "e2e",
      testIgnore: ["offline.spec.ts", "storybook.spec.ts", "visual.spec.ts"],
      use: { ...devices["Desktop Chrome"] },
    },
    { name: "mobile", testMatch: ["responsive.spec.ts"], use: { ...devices["Pixel 7"] } },
    { name: "offline", testMatch: ["offline.spec.ts"], use: { ...devices["Desktop Chrome"] } },
    {
      name: "storybook",
      testMatch: ["storybook.spec.ts"],
      use: { ...devices["Desktop Chrome"], contextOptions: { reducedMotion: "reduce" } },
    },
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
      env: { NEXT_PUBLIC_DEMO: "1", API_URL: unreachable },
    },
    {
      command: `yarn next start -p ${adminFallback}`,
      cwd: "../admin",
      port: adminFallback,
      reuseExistingServer: false,
      env: { NEXT_PUBLIC_DEMO: "1", DATABASE_URL: `postgres://unravel:none@127.0.0.1:9/unravel` },
    },
  ],
});
