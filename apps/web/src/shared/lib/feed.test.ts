import { buildRssFeed, escapeXml, type FeedChannel } from "./feed";

const channel: FeedChannel = {
  title: "Unravel 소식",
  link: "https://example.com/",
  selfUrl: "https://example.com/feed.xml",
  description: "새 문제와 변경 기록",
  language: "ko",
  items: [
    {
      title: "오래된 소식",
      link: "https://example.com/a",
      guid: "a",
      description: "첫째",
      pubDate: new Date("2026-11-01T00:00:00Z"),
    },
    {
      title: "날짜 없는 <문제> & '따옴표'",
      link: "https://example.com/problems/x",
      guid: "https://example.com/problems/x",
      guidIsLink: true,
      description: 'a < b && "c"',
      categories: ["입문", "배열"],
    },
    {
      title: "새 소식",
      link: "https://example.com/b",
      guid: "b",
      description: "둘째",
      pubDate: new Date("2026-11-23T00:00:00Z"),
    },
  ],
};

function parse(xml: string) {
  return new DOMParser().parseFromString(xml, "application/xml");
}

describe("RSS 피드 만들기", () => {
  it("올바른 XML이고 RSS 2.0 필수 요소와 언어·자기 주소가 있다", () => {
    const doc = parse(buildRssFeed(channel));
    expect(doc.querySelector("parsererror")).toBeNull();
    expect(doc.documentElement.getAttribute("version")).toBe("2.0");
    expect(doc.querySelector("channel > title")?.textContent).toBe("Unravel 소식");
    expect(doc.querySelector("channel > link")?.textContent).toBe("https://example.com/");
    expect(doc.querySelector("channel > language")?.textContent).toBe("ko");
    expect(doc.getElementsByTagName("atom:link")[0]?.getAttribute("href")).toBe(
      "https://example.com/feed.xml",
    );
  });

  it("날짜 있는 항목을 최신순으로 먼저, 날짜 없는 항목을 뒤에 둔다", () => {
    const doc = parse(buildRssFeed(channel));
    const titles = [...doc.querySelectorAll("item > title")].map((t) => t.textContent);
    expect(titles).toEqual(["새 소식", "오래된 소식", "날짜 없는 <문제> & '따옴표'"]);
  });

  it("특수 문자를 이스케이프해도 읽으면 원문이 그대로다", () => {
    const doc = parse(buildRssFeed(channel));
    const item = [...doc.querySelectorAll("item")].find((i) =>
      i.querySelector("title")?.textContent?.startsWith("날짜 없는"),
    );
    expect(item?.querySelector("description")?.textContent).toBe('a < b && "c"');
    expect([...(item?.querySelectorAll("category") ?? [])].map((c) => c.textContent)).toEqual([
      "입문",
      "배열",
    ]);
    expect(item?.querySelector("guid")?.getAttribute("isPermaLink")).toBe("true");
  });

  it("lastBuildDate는 가장 새 항목의 날짜라 요청마다 바뀌지 않는다", () => {
    const doc = parse(buildRssFeed(channel));
    expect(doc.querySelector("lastBuildDate")?.textContent).toBe("Mon, 23 Nov 2026 00:00:00 GMT");
    expect(buildRssFeed(channel)).toBe(buildRssFeed(channel));
  });

  it("항목마다 title·link·guid·description이 있고 pubDate는 RFC 822 형식이다", () => {
    const doc = parse(buildRssFeed(channel));
    for (const item of doc.querySelectorAll("item")) {
      for (const name of ["title", "link", "guid", "description"]) {
        expect(item.querySelector(name)?.textContent).toBeTruthy();
      }
      expect(item.querySelector("link")?.textContent).toMatch(/^https?:\/\//);
    }
    expect(doc.querySelector("item > pubDate")?.textContent).toMatch(
      /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/,
    );
  });

  it("XML에 넣을 수 없는 제어 문자는 지운다", () => {
    expect(escapeXml("가\u0000나\u000B다")).toBe("가나다");
  });
});
