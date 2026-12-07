// 정적 데모 빌드 전에 PGlite의 WASM·데이터 파일을 앱의 public/pglite/로 복사한다(브라우저가 같은 출처에서 받음).
// 쓰는 법: node ../../scripts/copy-pglite.mjs (앱 폴더에서)
import { cpSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// 지금 앱 폴더 기준으로 패키지 위치를 찾습니다.
const require = createRequire(join(process.cwd(), "package.json"));
// PGlite 패키지의 배포 파일이 든 폴더입니다.
const dist = dirname(require.resolve("@electric-sql/pglite"));
const to = join(process.cwd(), "public/pglite");
mkdirSync(to, { recursive: true });
// 브라우저 PGlite가 실행에 필요한 WASM 두 개와 초기 데이터 파일을 복사합니다.
for (const file of ["pglite.wasm", "initdb.wasm", "pglite.data"]) {
  cpSync(join(dist, file), join(to, file));
}
console.info("[pglite] public/pglite로 복사했습니다.");
