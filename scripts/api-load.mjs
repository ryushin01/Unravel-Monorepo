// NestJS API 부하 측정(로컬 전용, 운영 DB·운영 주소에는 쓰지 않는다). 먼저 yarn build로 apps/api/dist를 만든다.
// 메모리 PGlite로 API를 3430 포트에 띄우고 autocannon으로 읽기 경로를 잰다. 사용: yarn perf:api
import { spawn } from "node:child_process";
import autocannon from "autocannon";

const port = 3430;
const base = `http://127.0.0.1:${port}`;
const server = spawn("node", ["apps/api/dist/main.mjs"], {
  env: { ...process.env, PORT: String(port), DATABASE_URL: "", NEXT_PUBLIC_DEMO: "1" },
  stdio: ["ignore", "pipe", "inherit"],
});

await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("API가 120초 안에 뜨지 않았습니다.")), 120_000);
  server.stdout.on("data", (chunk) => {
    if (String(chunk).includes("[unravel-api]")) {
      clearTimeout(timer);
      resolve();
    }
  });
});

const targets = [
  { name: "문제 목록", path: "/problems" },
  { name: "문제 목록(거르기)", path: "/problems?level=3" },
  { name: "문제 상세", path: "/problems/knot-marks" },
  { name: "문제 상세(큰 숨은 테스트)", path: "/problems/tension-log" },
  { name: "초대 코드", path: "/invites/BYEOL1" },
];
// 첫 요청은 메모리 DB 시드를 기다리므로, 재기 전에 경로마다 한 번씩 불러 데운다.
for (const target of targets) await fetch(`${base}${target.path}`);

const rows = [];
try {
  for (const target of targets) {
    const result = await autocannon({
      url: `${base}${target.path}`,
      connections: 10,
      duration: 10,
    });
    rows.push(
      `| ${target.name} | \`GET ${target.path}\` | ${Math.round(result.requests.average)} | ${result.latency.p50} | ${result.latency.p99} | ${result.non2xx + result.errors} |`,
    );
  }
} finally {
  server.kill();
}
console.info(
  [
    "| 경로 | 요청 | 초당 요청(평균) | 지연 p50(ms) | 지연 p99(ms) | 실패 |",
    "| --- | --- | ---: | ---: | ---: | ---: |",
    ...rows,
  ].join("\n"),
);
