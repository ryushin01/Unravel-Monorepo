#!/usr/bin/env node
// 타입 검사를 TypeScript 7로 돌리는 작은 실행 파일입니다. 각 패키지의 typecheck 스크립트가 tsc 대신 이 파일(tsc7)을 부릅니다.
// Next.js·Storybook·drizzle-kit 같은 도구는 TS 7에 없는 기존 API가 필요해서, 루트의 typescript는 6으로 두고 7은 별칭 패키지(typescript-7)로 함께 설치했습니다.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

// ES 모듈에서는 require가 없어서 직접 만듭니다. 패키지의 위치를 찾는 데 씁니다.
const require = createRequire(import.meta.url);
// typescript-7 패키지 안의 tsc 실행 파일 경로입니다.
const tsc = path.join(path.dirname(require.resolve("typescript-7/package.json")), "bin/tsc");
// 지금 쓰는 Node로 tsc를 실행하고, 받은 인자(--noEmit 등)를 그대로 넘깁니다. stdio: "inherit"은 출력을 이 터미널에 그대로 보여 줍니다.
const { status, error } = spawnSync(process.execPath, [tsc, ...process.argv.slice(2)], {
  stdio: "inherit",
});
// 실행 자체에 실패했으면 오류로 멈추고, 아니면 tsc의 종료 코드를 그대로 돌려줍니다(타입 오류가 있으면 0이 아닙니다).
if (error) throw error;
process.exit(status ?? 1);
