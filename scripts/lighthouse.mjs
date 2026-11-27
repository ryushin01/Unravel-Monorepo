// 유저 웹·백오피스 프로덕션 빌드(next start)를 띄워 Lighthouse CI를 돌린다. 먼저 NEXT_PUBLIC_DEMO=1 yarn build.
// 결과는 파일로만 남긴다(.lighthouseci/, --upload.target=filesystem). Chrome은 Playwright의 Chromium을 쓴다.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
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

// 쪽마다 카테고리 점수를 표로 남긴다(CI는 $GITHUB_STEP_SUMMARY에도 붙인다).
const rows = ["web", "admin"].flatMap((app) => {
  const manifest = JSON.parse(readFileSync(`.lighthouseci/${app}/manifest.json`, "utf8"));
  return manifest.map(
    ({ url, summary }) =>
      `| ${new URL(url).pathname} (${app}) | ${summary.performance} | ${summary.accessibility} | ${summary["best-practices"]} | ${summary.seo} |`,
  );
});
const table = [
  "### Lighthouse(데스크톱)",
  "",
  "| 쪽 | 성능 | 접근성 | 권장 사항 | SEO |",
  "| --- | ---: | ---: | ---: | ---: |",
  ...rows,
  "",
].join("\n");
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table);
console.info(table);
