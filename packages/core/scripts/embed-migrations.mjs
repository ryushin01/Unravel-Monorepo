// drizzle-kit이 만든 SQL 마이그레이션을 TS 모듈로 옮긴다. 서버리스 번들(Vercel)과 PGlite가 파일을 따로 읽지 않아도 되게 한다.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "drizzle");
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();
const body = files
  .map(
    (f) =>
      `  { name: ${JSON.stringify(f)}, sql: ${JSON.stringify(readFileSync(join(dir, f), "utf8"))} },`,
  )
  .join("\n");
writeFileSync(
  join(root, "src/db/migrations.generated.ts"),
  `// 자동 생성 파일: yarn db:generate가 drizzle/*.sql에서 만든다. 손으로 고치지 않는다.\nexport const migrations: { name: string; sql: string }[] = [\n${body}\n];\n`,
);
console.info(`migrations.generated.ts: ${files.length}개`);
