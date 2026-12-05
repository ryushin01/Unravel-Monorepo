// 정적 데모 빌드(out/) 뒤에 Cloudflare Pages용 _headers·_redirects를 만든다.
// 쓰는 법: node ../../scripts/pages-files.mjs web|admin (앱 폴더에서)
// 보안 헤더는 서버 빌드(next.config의 headers())와 같은 값(@unravel/config/security-headers)을 쓰고,
// 브라우저 PGlite가 WASM을 컴파일하도록 script-src에 'wasm-unsafe-eval'만 더한다.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { securityHeaders, storybookHeaders } from "@unravel/config/security-headers";

const app = process.argv[2];
if (app !== "web" && app !== "admin") throw new Error("web 또는 admin을 넘겨 주세요.");
const out = join(process.cwd(), "out");

const block = (path, headers, detach = []) =>
  [
    path,
    ...detach.map((name) => `  ! ${name}`),
    ...headers.map(({ key, value }) => `  ${key}: ${value}`),
  ].join("\n");

// 채점 워커 응답 헤더(네트워크를 막는 따로 된 CSP). 워커 라우트가 빌드 때 함께 내보낸 값을 읽고 지운다.
const workerHeadersFile = join(out, "judge/worker-headers.json");
const workerHeaders = Object.entries(JSON.parse(readFileSync(workerHeadersFile, "utf8")))
  .filter(([key]) => key !== "Content-Type")
  .map(([key, value]) => ({ key, value }));
rmSync(workerHeadersFile);

const page = securityHeaders({ wasm: true });
const blocks = [
  block("/*", page),
  // 페이지 CSP와 겹치면 둘 다 적용되어 워커가 코드를 실행하지 못하므로 떼어 낸다.
  block("/judge/worker.js", workerHeaders, ["Content-Security-Policy"]),
  block("/pglite/*", [{ key: "Cache-Control", value: "public, max-age=86400" }]),
];
// Storybook은 같은 출처의 미리보기 iframe을 띄우므로 프레임 관련 두 헤더만 바꾼다(나머지는 /*의 값을 그대로 받음).
// Pages는 같은 이름의 헤더가 두 규칙에 있으면 쉼표로 이어 붙이므로, 바꿀 헤더만 떼어 내고 다시 단다.
const framing = ["Content-Security-Policy", "X-Frame-Options"];
if (app === "web" && existsSync(join(out, "storybook"))) {
  const storybook = storybookHeaders().filter(({ key }) => framing.includes(key));
  blocks.push(block("/storybook/*", storybook, framing));
}
writeFileSync(join(out, "_headers"), `${blocks.join("\n\n")}\n`);

// 동적 주소(id·slug)는 자리표시(`_`) 한 쪽으로 보낸다(200: 주소창은 그대로). 화면은 주소창에서 id를 읽는다.
// _redirects가 정적 파일보다 먼저 적용되므로, 같은 층의 고정 화면(예: /company/new/)은 자기 자신으로 먼저 보낸다.
const dynamicRoutes = app === "web" ? ["/problems", "/company", "/tests"] : ["/problems"];
const rule = (from, to) => [`${from}/* ${to}/:splat 200`, `${from} ${to}/ 200`];
const redirects = dynamicRoutes.flatMap((base) => {
  const fixed = readdirSync(join(out, base), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "_")
    .flatMap((entry) => rule(`${base}/${entry.name}`, `${base}/${entry.name}`));
  return [...fixed, ...rule(`${base}/:id`, `${base}/_`)];
});
writeFileSync(join(out, "_redirects"), `${redirects.join("\n")}\n`);
console.info(`[pages] out/_headers·out/_redirects를 만들었습니다(${app}).`);
