import { expect, test } from "@playwright/test";
import { z } from "zod";
import { expectNoAxeViolations } from "./helpers";

// 접근성 전수 검사: 공개 문제 50개마다 문제 설명, 단계별 해설을 모두 펼친 상태, 모범 답안 해설을 펼친 상태를
// axe(WCAG 2.2 AA)로 검사한다. 마크다운 본문(표·수식·코드)의 대비·이름·구조 문제를 문제마다 잡는다.
// 다른 화면·상태는 web·admin·offline·storybook 검사가 맡는다.

const sitemapSchema = z.string();

test("모든 공개 문제: 설명·모든 단계·모범 답안 해설에 axe 위반이 없다", async ({
  page,
  request,
}) => {
  test.setTimeout(600_000);
  const xml = sitemapSchema.parse(await (await request.get("/sitemap.xml")).text());
  const slugs = [...xml.matchAll(/\/problems\/([a-z0-9-]+)</g)].map((m) => m[1] ?? "");
  expect(slugs.length).toBe(50);
  for (const slug of slugs) {
    await test.step(slug, async () => {
      await page.goto(`/problems/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const reveal = page.getByRole("button", { name: /단계 보기/ });
      while ((await reveal.count()) > 0) await reveal.first().click();
      await expect(page.getByText("모든 단계를 펼쳤습니다.")).toBeVisible();
      const editorial = page.getByRole("region", { name: "모범 답안 해설" });
      await editorial.getByRole("button", { name: "해설 보기" }).click();
      await editorial.getByRole("button", { name: "네, 해설을 봅니다" }).click();
      await expect(editorial.getByRole("heading", { name: "접근 방법" })).toBeVisible();
      await expectNoAxeViolations(page);
    });
  }
});
