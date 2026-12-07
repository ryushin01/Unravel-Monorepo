// 패키지마다 Jest가 만든 coverage/coverage-summary.json을 모아 마크다운 표로 낸다.
// CI는 결과를 $GITHUB_STEP_SUMMARY에 붙이고, 로컬에서는 화면에 찍는다. 사용: node scripts/coverage-summary.mjs
import { appendFileSync, existsSync, readFileSync } from "node:fs";

// 커버리지를 모을 패키지 목록입니다.
const packages = [
  "packages/judge",
  "packages/markdown",
  "packages/domain",
  "packages/core",
  "packages/ui",
  "apps/api",
  "apps/web",
  "apps/admin",
];
const metrics = ["statements", "branches", "functions", "lines"];
// 패키지마다 표 한 줄을 만듭니다.
const rows = packages.map((dir) => {
  const file = `${dir}/coverage/coverage-summary.json`;
  // 테스트를 돌리지 않아 요약 파일이 없으면 칸을 "–"로 채웁니다.
  if (!existsSync(file)) return `| ${dir} | ${metrics.map(() => "–").join(" | ")} |`;
  // 패키지 전체 합계(total)만 읽습니다.
  const { total } = JSON.parse(readFileSync(file, "utf8"));
  return `| ${dir} | ${metrics.map((key) => `${total[key].pct}%`).join(" | ")} |`;
});
const table = [
  "### 커버리지(Jest 내장, V8)",
  "",
  "로직 계층(judge·markdown·domain, core 게이트웨이)은 80% 미만이면 실패하고, 나머지는 1.6.2 기준선 아래로 내려가면 실패합니다.",
  "",
  "| 패키지 | 문장 | 분기 | 함수 | 줄 |",
  "| --- | ---: | ---: | ---: | ---: |",
  ...rows,
  "",
].join("\n");
// CI에서는 작업 요약 화면에도 표를 붙입니다.
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, table);
console.info(table);
