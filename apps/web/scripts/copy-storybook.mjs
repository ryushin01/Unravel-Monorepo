// @unravel/ui의 Storybook 정적 빌드를 웹의 /storybook/ 아래로 복사한다(공개 데모에서 함께 본다).
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// 웹 앱 폴더(이 스크립트의 한 단계 위)입니다.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "../../packages/ui/storybook-static");
const to = join(root, "public/storybook");
// Storybook을 빌드하지 않았으면 경고만 남기고 성공으로 끝냅니다(웹 빌드는 계속됩니다).
if (!existsSync(from)) {
  console.warn(
    "[storybook] packages/ui/storybook-static이 없어 복사하지 않습니다. yarn build-storybook을 먼저 실행하세요.",
  );
  process.exit(0);
}
// 지난번 복사본을 지워 사라진 파일이 남지 않게 합니다.
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
console.info("[storybook] public/storybook으로 복사했습니다.");
