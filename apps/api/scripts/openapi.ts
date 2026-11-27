// NestJS 컨트롤러에서 OpenAPI 명세(apps/api/openapi.json)를 만들고, openapi-typescript로 경로 타입
// (packages/domain/src/api-paths.generated.ts)을 만든다. 컨트롤러를 고치면 다시 돌려 두 파일을 함께 커밋한다.
// 실행: yarn workspace @unravel/api openapi. api.test.ts가 커밋한 명세와 컨트롤러가 같은지 확인한다.
import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import openapiTS, { astToString } from "openapi-typescript";
import { createApp } from "../src/app";
import { createOpenApiDocument } from "../src/openapi";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const specUrl = new URL("../openapi.json", import.meta.url);
const typesUrl = new URL("../../../packages/domain/src/api-paths.generated.ts", import.meta.url);

// 명세만 만들므로 DB에는 닿지 않는다.
const app = await createApp(async () => {
  throw new Error("명세를 만들 때는 DB를 쓰지 않습니다.");
});
const document = createOpenApiDocument(app);
await app.close();

await writeFile(specUrl, `${JSON.stringify(document, null, 2)}\n`);
const ast = await openapiTS(specUrl);
await writeFile(
  typesUrl,
  `// 자동 생성 파일: yarn workspace @unravel/api openapi가 apps/api/openapi.json에서 만든다. 손으로 고치지 않는다.\n${astToString(ast)}`,
);
execFileSync(
  "yarn",
  ["biome", "format", "--write", fileURLToPath(specUrl), fileURLToPath(typesUrl)],
  { cwd: root, stdio: "ignore" },
);
console.info("openapi.json, api-paths.generated.ts를 만들었습니다.");
