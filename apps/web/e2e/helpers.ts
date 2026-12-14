import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

// 백오피스 주소는 포트 설정(ports.ts)을 따릅니다. 기존 가져오기 경로를 지키려고 여기서 다시 내보냅니다.
import { ADMIN } from "./ports";

export { ADMIN };

/** WCAG 2.2 AA 규칙으로 axe 검사. 위반이 있으면 규칙 이름과 대상을 보여 주며 실패한다. */
export async function expectNoAxeViolations(page: Page) {
  // 쪽 제목(<title>)은 스트리밍되는 메타데이터라 load 직후에는 아직 없을 수 있다. 부하가 큰 실행에서도 흔들리지 않게
  // 제목이 들어온 뒤에 검사한다(5초가 지나도 비어 있으면 여기서 실패한다).
  await expect.poll(() => page.title(), { timeout: 5_000 }).not.toBe("");
  // 펼칠 때의 떠오르기 애니메이션(투명도) 도중에는 글자 대비가 잠깐 낮게 계산된다. 끝이 있는 애니메이션이
  // 모두 끝난 뒤 검사한다(무한 반복 장식 애니메이션은 기다리지 않음, 최대 3초).
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
          .map((animation) => animation.finished.catch(() => undefined)),
      ),
      new Promise((resolve) => setTimeout(resolve, 3_000)),
    ]),
  );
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

/**
 * CodeEditor(textarea)에 코드를 통째로 넣는다. 바쁜 기기(CI)에서는 하이드레이션 전에 넣은 코드가 React에 닿지 않고
 * 시작 코드로 되돌아가 시작 코드가 실행됐다. 편집기가 받은 코드는 초안으로 저장되므로, 초안에 남을 때까지 다시 넣는다.
 */
export async function typeCode(page: Page, code: string) {
  const editor = page.getByRole("textbox", { name: "풀이 코드 (JavaScript)" });
  await expect(async () => {
    // 같은 값을 다시 채우면 change가 일어나지 않으므로 먼저 비운다.
    await editor.fill("");
    await editor.fill(code);
    const drafts = await page.evaluate(() =>
      Object.keys(localStorage)
        .filter((key) => key.startsWith("unravel:draft:"))
        .map((key) => localStorage.getItem(key)),
    );
    expect(drafts).toContain(code);
  }).toPass({ timeout: 15_000 });
}
