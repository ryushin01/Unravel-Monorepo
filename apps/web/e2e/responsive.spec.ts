import { expect, test } from "@playwright/test";
import { ADMIN } from "./helpers";

const pages = ["/", "/problems", "/problems/rising-threads", "/login", "/tests", `${ADMIN}/login`];

for (const path of pages) {
  test(`좁은 화면에서 가로로 넘치지 않는다: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
