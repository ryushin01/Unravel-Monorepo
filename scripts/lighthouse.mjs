// 유저 웹·백오피스 프로덕션 빌드(next start)를 띄워 Lighthouse CI를 돌린다. 먼저 NEXT_PUBLIC_DEMO=1 yarn build.
// 결과는 파일로만 남긴다(.lighthouseci/, --upload.target=filesystem). Chrome은 Playwright의 Chromium을 쓴다.
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";

// 웹 앱의 node_modules에서 Playwright를 찾으려고 웹 package.json 기준의 require를 만듭니다.
const require = createRequire(new URL("../apps/web/package.json", import.meta.url));
const { chromium } = require("@playwright/test");
// CHROME_PATH가 없으면 Playwright가 받아 둔 Chromium을 씁니다.
const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() };

for (const app of ["web", "admin"]) {
  console.info(`\nLighthouse: ${app}`);
  // 앱마다 설정 파일(lighthouse/<앱>.cjs)대로 서버를 띄우고 측정·기준 검사까지 합니다. 기준을 밑돌면 여기서 실패합니다.
  execFileSync("yarn", ["lhci", "autorun", `--config=lighthouse/${app}.cjs`], {
    stdio: "inherit",
    env,
  });
}

// 쪽마다 카테고리 점수를 표로 남긴다(CI는 $GITHUB_STEP_SUMMARY에도 붙인다).
const rows = ["web", "admin"].flatMap((app) => {
  // 측정한 쪽 목록과 카테고리 점수가 든 파일입니다.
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
