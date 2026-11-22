import { expect, test } from "@playwright/test";
import { z } from "zod";
import { expectNoAxeViolations } from "./helpers";

// 웹에 함께 실린 Storybook(/storybook/)의 모든 스토리를 띄워 axe로 검사한다.
const indexSchema = z.object({
  entries: z.record(z.string(), z.object({ id: z.string(), type: z.string() })),
});

test("모든 스토리가 그려지고 접근성 위반이 없다", async ({ page, request }) => {
  const index = indexSchema.parse(await (await request.get("/storybook/index.json")).json());
  const stories = Object.values(index.entries).filter((entry) => entry.type === "story");
  expect(stories.length).toBeGreaterThan(15);
  for (const story of stories) {
    await test.step(story.id, async () => {
      // Storybook a11y 애드온의 자동 검사와 겹치지 않게 수동 모드로 띄운 뒤 직접 axe를 돌린다.
      await page.goto(
        `/storybook/iframe.html?id=${story.id}&viewMode=story&globals=a11y.manual:!true`,
      );
      await expect(page.locator("#storybook-root > *").first()).toBeAttached();
      await expectNoAxeViolations(page);
    });
  }
});
