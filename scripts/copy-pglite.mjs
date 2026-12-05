// 정적 데모 빌드 전에 PGlite의 WASM·데이터 파일을 앱의 public/pglite/로 복사한다(브라우저가 같은 출처에서 받음).
// 쓰는 법: node ../../scripts/copy-pglite.mjs (앱 폴더에서)
import { cpSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(join(process.cwd(), "package.json"));
const dist = dirname(require.resolve("@electric-sql/pglite"));
const to = join(process.cwd(), "public/pglite");
mkdirSync(to, { recursive: true });
for (const file of ["pglite.wasm", "initdb.wasm", "pglite.data"]) {
  cpSync(join(dist, file), join(to, file));
}
console.info("[pglite] public/pglite로 복사했습니다.");
