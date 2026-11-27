// 유저 웹·백오피스 프로덕션 빌드(next start)를 띄워 Lighthouse CI를 돌린다. 먼저 NEXT_PUBLIC_DEMO=1 yarn build.
// 결과는 파일로만 남긴다(.lighthouseci/, --upload.target=filesystem). Chrome은 Playwright의 Chromium을 쓴다.
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(new URL("../apps/web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() };

for (const app of ["web", "admin"]) {
  console.info(`\nLighthouse: ${app}`);
  execFileSync("yarn", ["lhci", "autorun", `--config=lighthouse/${app}.cjs`], {
    stdio: "inherit",
    env,
  });
}
