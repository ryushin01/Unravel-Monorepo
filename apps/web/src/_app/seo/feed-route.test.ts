/**
 * @jest-environment node
 */
import type { ProblemSummary } from "@unravel/domain";
import { getCatalog } from "@/entities/problem/index.server";
import { GET } from "./feed";

jest.mock("@/entities/problem/index.server", () => ({ getCatalog: jest.fn() }));

const problem = (slug: string, published = true): ProblemSummary => ({
  id: "00000000-0000-4000-8000-000000000000",
  slug,
  title: `${slug} 제목 & <태그>`,
  level: 1,
  tags: ["배열"],
  summary: `${slug} 한 줄 소개`,
  published,
  acceptedCount: 0,
  submissionCount: 0,
  updatedAt: "2026-11-02T00:00:00.000Z",
});

describe("GET /feed.xml", () => {
  it("RSS 콘텐츠 형식과 캐시 헤더로 올바른 XML을 돌려준다", async () => {
    jest.mocked(getCatalog).mockResolvedValue([problem("count-knots"), problem("draft", false)]);
    const response = await GET();
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/rss+xml; charset=utf-8");
    expect(response.headers.get("cache-control")).toContain("s-maxage");

    const xml = await response.text();
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<language>ko</language>");
    expect(xml).toContain("&lt;태그&gt;");
    expect(xml).not.toContain("draft");
    // 각 항목은 절대 주소 링크와 guid를 가진다.
    const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
    expect(items.length).toBeGreaterThan(1);
    for (const item of items) {
      expect(item).toMatch(/<link>https?:\/\/[^<]+<\/link>/);
      expect(item).toMatch(/<guid [^>]*>[^<]+<\/guid>/);
    }
  });
});
