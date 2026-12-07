// NestJS API 부하 측정(로컬 전용, 운영 DB·운영 주소에는 쓰지 않는다). 먼저 yarn build로 apps/api/dist를 만든다.
// 메모리 PGlite로 API를 3430 포트에 띄우고 autocannon으로 읽기 경로를 잰다. 사용: yarn perf:api
import { spawn } from "node:child_process";
import autocannon from "autocannon";

// 다른 프로젝트·E2E(3410~3413)와 겹치지 않는 포트입니다.
const port = 3430;
const base = `http://127.0.0.1:${port}`;
// 묶어 둔 API를 따로 된 프로세스로 띄웁니다.
const server = spawn("node", ["apps/api/dist/main.mjs"], {
  // DATABASE_URL을 비워 메모리 PGlite를 쓰게 하고, 데모 모드로 시드를 넣습니다.
  env: { ...process.env, PORT: String(port), DATABASE_URL: "", NEXT_PUBLIC_DEMO: "1" },
  // 표준 출력은 받아서 "떴다"는 줄을 기다리는 데 쓰고, 오류 출력은 그대로 보여 줍니다.
  stdio: ["ignore", "pipe", "inherit"],
});

// 서버가 시작 안내 줄을 찍을 때까지 기다립니다.
await new Promise((resolve, reject) => {
  // 120초 안에 뜨지 않으면 실패로 멈춥니다.
  const timer = setTimeout(() => reject(new Error("API가 120초 안에 뜨지 않았습니다.")), 120_000);
  server.stdout.on("data", (chunk) => {
    // main.ts가 찍는 시작 안내 줄을 보면 준비된 것입니다.
    if (String(chunk).includes("[unravel-api]")) {
      clearTimeout(timer);
      resolve();
    }
  });
});

// 잴 읽기 경로들입니다. 큰 숨은 테스트가 있는 문제도 넣어 응답이 큰 경우를 봅니다.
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
    // 동시 연결 10개로 10초 동안 요청을 보내 처리량과 지연을 잽니다.
    const result = await autocannon({
      url: `${base}${target.path}`,
      connections: 10,
      duration: 10,
    });
    rows.push(
      // 마크다운 표 한 줄로 만듭니다. 실패는 2xx가 아닌 응답과 연결 오류를 더한 수입니다.
      `| ${target.name} | \`GET ${target.path}\` | ${Math.round(result.requests.average)} | ${result.latency.p50} | ${result.latency.p99} | ${result.non2xx + result.errors} |`,
    );
  }
} finally {
  // 재다가 실패해도 띄운 서버는 꼭 끕니다.
  server.kill();
}
console.info(
  [
    "| 경로 | 요청 | 초당 요청(평균) | 지연 p50(ms) | 지연 p99(ms) | 실패 |",
    "| --- | --- | ---: | ---: | ---: | ---: |",
    ...rows,
  ].join("\n"),
);
