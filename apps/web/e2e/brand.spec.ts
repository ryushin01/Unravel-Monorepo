import { expect, test } from "@playwright/test";
import { ADMIN } from "./helpers";

for (const [name, base, site] of [
  ["유저 웹", "", "https://unravel-web-ryushin01.vercel.app"],
  ["백오피스", ADMIN, "https://unravel-admin-ryushin01.vercel.app"],
] as const) {
  test(`${name}: 파비콘·앱 아이콘·OG 이미지가 저장소에서 내려오고 메타데이터가 운영 주소를 가리킨다`, async ({
    page,
    request,
  }) => {
    for (const path of [
      "/favicon.ico",
      "/icon.png",
      "/apple-icon.png",
      "/opengraph-image.png",
      "/twitter-image.png",
    ]) {
      const response = await request.get(`${base}${path}`);
      expect(response.status(), path).toBe(200);
    }
    await page.goto(`${base}/login`);
    const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
    expect(og).toMatch(new RegExp(`^${site.replaceAll(".", "\\.")}/opengraph-image\\.png`));
    await expect(page.locator('meta[property="og:image:width"]').first()).toHaveAttribute(
      "content",
      "1200",
    );
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
      "content",
      "summary_large_image",
    );
    await expect(page.locator('meta[property="og:image:alt"]').first()).toHaveAttribute(
      "content",
      /Unravel 로고/,
    );
    await expect(page.locator('link[rel="icon"][href*="favicon.ico"]').first()).toBeAttached();
    await expect(page.locator('link[rel="apple-touch-icon"]')).toBeAttached();
  });
}

test("머리글 로고는 'Unravel'로 읽히는 첫 화면 링크다", async ({ page }) => {
  await page.goto("/problems");
  await expect(page.getByRole("banner").getByRole("link", { name: "Unravel" })).toHaveAttribute(
    "href",
    "/",
  );
});
