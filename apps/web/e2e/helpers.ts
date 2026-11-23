import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const ADMIN = "http://localhost:3411";

/** WCAG 2.2 AA 규칙으로 axe 검사. 위반이 있으면 규칙 이름과 대상을 보여 주며 실패한다. */
export async function expectNoAxeViolations(page: Page) {
  // 쪽 제목(<title>)은 스트리밍되는 메타데이터라 load 직후에는 아직 없을 수 있다. 부하가 큰 실행에서도 흔들리지 않게
  // 제목이 들어온 뒤에 검사한다(5초가 지나도 비어 있으면 여기서 실패한다).
  await expect.poll(() => page.title(), { timeout: 5_000 }).not.toBe("");
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const summary = results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
  );
  expect(summary).toEqual([]);
}

export async function demoLogin(page: Page, role: "학습자" | "기업 담당자") {
  await page.goto("/login");
  await page.getByRole("button", { name: `${role}로 둘러보기` }).click();
  await page.waitForURL(role === "학습자" ? "**/problems" : "**/company");
}

export async function adminLogin(page: Page, base = ADMIN) {
  await page.goto(`${base}/login`);
  await page.getByRole("button", { name: "운영자로 둘러보기" }).click();
  await page.waitForURL(`${base}/`);
}

/** CodeEditor(textarea)에 코드를 통째로 넣는다. */
export async function typeCode(page: Page, code: string) {
  const editor = page.getByRole("textbox", { name: "풀이 코드 (JavaScript)" });
  await editor.fill(code);
}
