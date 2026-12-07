// drizzle-kit이 만든 SQL 마이그레이션을 TS 모듈로 옮긴다. 서버리스 번들(Vercel)과 PGlite가 파일을 따로 읽지 않아도 되게 한다.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "drizzle");
// .sql 파일만 골라 이름순(= 적용 순서)으로 늘어놓습니다.
const files = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort();
// 파일마다 { name, sql } 한 줄을 만듭니다. JSON.stringify로 따옴표·줄바꿈을 안전하게 옮깁니다.
const body = files
  .map(
    (f) =>
      `  { name: ${JSON.stringify(f)}, sql: ${JSON.stringify(readFileSync(join(dir, f), "utf8"))} },`,
  )
  .join("\n");
// 맨 위에 자동 생성 안내를 붙여 TS 모듈로 씁니다.
writeFileSync(
  join(root, "src/db/migrations.generated.ts"),
  `// 자동 생성 파일: yarn db:generate가 drizzle/*.sql에서 만든다. 손으로 고치지 않는다.\nexport const migrations: { name: string; sql: string }[] = [\n${body}\n];\n`,
);
console.info(`migrations.generated.ts: ${files.length}개`);
