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

test("Storybook 사이드바가 같은 출처 미리보기를 iframe으로 띄운다", async ({ page, request }) => {
  // 이 경로에서만 같은 출처 프레임을 허용하고, 다른 화면은 어디에도 끼워 넣지 못하게 둔다.
  const manager = await request.get("/storybook/index.html");
  expect(manager.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(manager.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  const preview = await request.get("/storybook/iframe.html");
  expect(preview.headers()["x-frame-options"]).toBe("SAMEORIGIN");
  const home = await request.get("/problems");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["x-frame-options"]).toBe("DENY");

  const blocked: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("frame-ancestors")) blocked.push(message.text());
  });
  await page.goto("/storybook/index.html");
  await expect(
    page.frameLocator("#storybook-preview-iframe").locator("#storybook-root > *").first(),
  ).toBeAttached({ timeout: 20_000 });
  expect(blocked).toEqual([]);
});
