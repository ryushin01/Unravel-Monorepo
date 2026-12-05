import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/** package.json의 scripts만 읽습니다(시험은 packages/ui에서 돕니다). */
function scriptsOf(file: string): Record<string, string> {
  const json: unknown = JSON.parse(readFileSync(resolve(process.cwd(), file), "utf8"));
  if (typeof json !== "object" || json === null || !("scripts" in json)) return {};
  const scripts = json.scripts;
  if (typeof scripts !== "object" || scripts === null) return {};
  return Object.fromEntries(
    Object.entries(scripts).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
}

describe("루트 스크립트가 부르는 ui 패키지 스크립트", () => {
  it("루트에서 `yarn workspace @unravel/ui <이름>`으로 부르는 스크립트가 ui 패키지에 있습니다", () => {
    const root = scriptsOf("../../package.json");
    const ui = scriptsOf("package.json");
    const called = Object.values(root)
      .flatMap((command) => [...command.matchAll(/yarn workspace @unravel\/ui ([\w:-]+)/g)])
      .flatMap((match) => (match[1] ? [match[1]] : []));
    expect(called.length).toBeGreaterThan(0);
    expect(called.filter((name) => !(name in ui))).toEqual([]);
  });
});
