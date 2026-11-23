// CHANGELOG.md를 읽어 피드에 쓸 릴리스 목록(src/entities/release/model/releases.generated.ts)을 만든다.
// 배포 서버리스 번들에는 저장소 루트의 CHANGELOG.md가 없으므로, 문서를 고칠 때마다 이 스크립트로 다시 만들어 함께 커밋한다.
// Node 24 이상이 TypeScript 파일을 바로 불러온다.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseChangelog } from "../src/entities/release/lib/parse-changelog.ts";

const web = join(dirname(fileURLToPath(import.meta.url)), "..");
const releases = parseChangelog(readFileSync(join(web, "../../CHANGELOG.md"), "utf8"));
const target = join(web, "src/entities/release/model/releases.generated.ts");

writeFileSync(
  target,
  `// 자동 생성 파일: yarn workspace @unravel/web releases가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.\nimport type { Release } from "../lib/parse-changelog";\n\nexport const releases: Release[] = ${JSON.stringify(releases, null, 2)};\n`,
);
execFileSync("yarn", ["biome", "format", "--write", target], {
  cwd: join(web, "../.."),
  stdio: "ignore",
});
console.info(`releases.generated.ts: ${releases.length}개`);
