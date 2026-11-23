import type { ProblemSummary } from "@unravel/domain";
import { releases } from "@/entities/release";
import { toFeedChannel } from "./feed";
import { buildRobots } from "./robots";
import { buildSitemap } from "./sitemap";

jest.mock("@/entities/problem/index.server", () => ({ getCatalog: jest.fn() }));

const problem = (
  slug: string,
  level: 1 | 2 | 3,
  day: number,
  published = true,
): ProblemSummary => ({
  id: "00000000-0000-4000-8000-000000000000",
  slug,
  title: `${slug} 제목`,
  level,
  tags: ["배열", "그리디"],
  summary: `${slug} 한 줄 소개`,
  published,
  acceptedCount: 3,
  submissionCount: 9,
  updatedAt: new Date(Date.UTC(2026, 10, day)).toISOString(),
});

const problems = [
  problem("count-knots", 1, 1),
  problem("long-threads", 2, 2),
  problem("draft", 1, 3, false),
];

describe("사이트맵", () => {
  it("첫 화면·문제 목록·문제 상세를 절대 주소로 담고 로그인·응시·기업 화면은 넣지 않는다", () => {
    const urls = buildSitemap(problems).map((entry) => entry.url);
    expect(urls).toEqual(expect.arrayContaining([expect.stringMatching(/\/$/)]));
    expect(urls.some((url) => url.endsWith("/problems"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/problems/count-knots"))).toBe(true);
    for (const url of urls) {
      expect(url).toMatch(/^https?:\/\//);
      expect(url).not.toMatch(/\/(login|me|company|tests|api|judge|storybook)(\/|$)/);
    }
  });

  it("lastmod는 문제의 수정 시각이라 요청마다 바뀌지 않는다", () => {
    const entry = buildSitemap(problems).find((e) => e.url.endsWith("/problems/long-threads"));
    expect(entry?.lastModified).toEqual(new Date("2026-11-02T00:00:00.000Z"));
    expect(buildSitemap(problems)).toEqual(buildSitemap(problems));
  });
});

describe("robots", () => {
  it("로그인이 필요한 화면·API·워커·Storybook은 막고 사이트맵 주소를 알려 준다", () => {
    const robots = buildRobots();
    const rule = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;
    expect(rule?.allow).toBe("/");
    expect(rule?.disallow).toEqual(
      expect.arrayContaining([
        "/api/",
        "/judge/",
        "/storybook/",
        "/login",
        "/me",
        "/company",
        "/tests",
      ]),
    );
    expect(robots.sitemap).toMatch(/^https?:\/\/.+\/sitemap\.xml$/);
  });
});

describe("피드", () => {
  it("공개된 문제만 싣고 릴리스 소식도 함께 싣는다", () => {
    const channel = toFeedChannel(problems, releases);
    const titles = channel.items.map((item) => item.title);
    expect(titles.some((title) => title.includes("draft"))).toBe(false);
    expect(titles.some((title) => title.includes("count-knots"))).toBe(true);
    expect(titles.some((title) => title.includes("릴리스"))).toBe(true);
  });

  it("문제 항목은 제목·한 줄 소개·난이도·태그만 담는다(해설·풀이 없음)", () => {
    const item = toFeedChannel(problems, []).items.find((i) => i.link.endsWith("/long-threads"));
    expect(item).toMatchObject({
      title: "[중급] long-threads 제목",
      description: "long-threads 한 줄 소개",
      categories: ["중급", "배열", "그리디"],
      guidIsLink: true,
    });
    expect(JSON.stringify(item)).not.toMatch(/referenceSolution|hiddenTests|steps|statement/);
  });

  it("항목은 최신순이고 guid가 모두 다르며 50개를 넘지 않는다", () => {
    const many = Array.from({ length: 70 }, (_, i) => problem(`p-${i}`, 1, (i % 28) + 1));
    const { items } = toFeedChannel(many, releases);
    expect(items.length).toBeLessThanOrEqual(50);
    const times = items.map((i) => i.pubDate?.getTime() ?? 0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(new Set(items.map((i) => i.guid)).size).toBe(items.length);
  });
});
