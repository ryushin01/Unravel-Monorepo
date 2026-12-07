import { expect, test } from "@playwright/test";
import { ADMIN } from "./helpers";

const SLUG = "knot-marks";

test.describe("피드·사이트맵·robots", () => {
  test("/feed.xml은 올바른 RSS 2.0이고 문제 정보만 담는다", async ({ page, request }) => {
    const response = await request.get("/feed.xml");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/rss+xml");
    const xml = await response.text();

    await page.goto("/");
    const parsed = await page.evaluate((text) => {
      const doc = new DOMParser().parseFromString(text, "application/xml");
      return {
        error: doc.querySelector("parsererror")?.textContent ?? null,
        version: doc.documentElement.getAttribute("version"),
        language: doc.querySelector("channel > language")?.textContent ?? null,
        items: [...doc.querySelectorAll("item")].map((item) => ({
          title: item.querySelector("title")?.textContent ?? "",
          link: item.querySelector("link")?.textContent ?? "",
          guid: item.querySelector("guid")?.textContent ?? "",
          description: item.querySelector("description")?.textContent ?? "",
        })),
      };
    }, xml);

    expect(parsed.error).toBeNull();
    expect(parsed.version).toBe("2.0");
    expect(parsed.language).toBe("ko");
    expect(parsed.items.length).toBeGreaterThan(10);
    for (const item of parsed.items) {
      expect(item.title).not.toBe("");
      expect(item.link).toMatch(/^https?:\/\//);
      expect(item.guid).not.toBe("");
      expect(item.description).not.toBe("");
    }
    expect(new Set(parsed.items.map((item) => item.guid)).size).toBe(parsed.items.length);
    // 피드는 최신순 50건까지라 가장 최근에 더한 문제가 들어 있다(오래된 문제는 50건 밖으로 밀릴 수 있다).
    expect(parsed.items.some((item) => item.link.endsWith("/problems/overlap-area"))).toBe(true);
    expect(parsed.items.some((item) => item.title.includes("릴리스"))).toBe(true);
    // 공개 문제의 해설 본문과 참고 풀이·숨은 테스트는 피드에 없다.
    expect(xml).not.toMatch(/referenceSolution|hiddenTests|function solution/);
  });

  test("피드는 요청마다 같은 내용이라 읽는 쪽에서 새 글로 바뀌지 않는다", async ({ request }) => {
    const [a, b] = await Promise.all([request.get("/feed.xml"), request.get("/feed.xml")]);
    expect(await a.text()).toBe(await b.text());
  });

  test("/robots.txt는 로그인이 필요한 경로를 막고 사이트맵 주소를 알려 준다", async ({
    request,
  }) => {
    const text = await (await request.get("/robots.txt")).text();
    expect(text).toMatch(/User-Agent: \*/i);
    expect(text).toContain("Allow: /");
    for (const path of ["/api/", "/judge/", "/storybook/", "/login", "/company", "/tests"]) {
      expect(text).toContain(`Disallow: ${path}`);
    }
    expect(text).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test("/sitemap.xml에는 공개 문제 상세가 있고 로그인·응시·기업 화면은 없다", async ({
    request,
  }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);
    const xml = await response.text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? "");
    expect(locs.length).toBeGreaterThan(10);
    expect(locs.some((url) => url.endsWith(`/problems/${SLUG}`))).toBe(true);
    for (const url of locs) {
      expect(url).toMatch(/^https?:\/\//);
      expect(url).not.toMatch(/\/(login|me|company|tests|api|judge|storybook)(\/|$)/);
    }
    expect(xml).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}/);
  });
});

test.describe("머리글 링크와 구조화 데이터", () => {
  async function jsonLd(page: import("@playwright/test").Page) {
    const texts = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ""));
    return texts.map((text) => JSON.parse(text) as Record<string, unknown>);
  }

  test("첫 화면: 피드 자동 발견 링크·정식 주소·WebSite JSON-LD", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
      "href",
      /\/feed\.xml$/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https?:\/\/[^/?#]+\/?$/,
    );
    const data = await jsonLd(page);
    expect(data).toContainEqual(
      expect.objectContaining({ "@type": "WebSite", name: "Unravel", inLanguage: "ko" }),
    );
  });

  test("문제 상세: LearningResource와 BreadcrumbList, 정식 주소, 피드 링크", async ({ page }) => {
    await page.goto(`/problems/${SLUG}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`/problems/${SLUG}$`),
    );
    await expect(page.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute(
      "href",
      /\/feed\.xml$/,
    );
    const data = await jsonLd(page);
    const resource = data.find((d) => d["@type"] === "LearningResource");
    expect(resource).toMatchObject({
      inLanguage: "ko",
      isAccessibleForFree: true,
      educationalLevel: "입문",
    });
    expect(String(resource?.url)).toMatch(new RegExp(`/problems/${SLUG}$`));
    const crumbs = data.find((d) => d["@type"] === "BreadcrumbList");
    const list = crumbs?.itemListElement as { position: number; item: string }[];
    expect(list.map((c) => c.position)).toEqual([1, 2, 3]);
    // Google이 중단한 Course 마크업은 쓰지 않는다.
    expect(JSON.stringify(data)).not.toContain('"Course"');
    // 풀이 정답이나 숨은 테스트가 구조화 데이터에 들어가지 않는다.
    expect(JSON.stringify(data)).not.toMatch(/referenceSolution|hiddenTests/);
  });

  test("문제 목록: 정식 주소가 검색 조건 없는 주소다", async ({ page }) => {
    await page.goto("/problems?q=%EC%8B%A4&level=2");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/problems$/);
  });
});

test.describe("백오피스는 검색에 노출하지 않는다", () => {
  test("robots.txt는 모두 막고 페이지에는 noindex가 있다", async ({ page, request }) => {
    const text = await (await request.get(`${ADMIN}/robots.txt`)).text();
    expect(text).toMatch(/User-Agent: \*/i);
    expect(text).toContain("Disallow: /");
    await page.goto(`${ADMIN}/login`);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  });
});
