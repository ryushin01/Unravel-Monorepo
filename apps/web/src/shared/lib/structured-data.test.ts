import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  pageAlternates,
  serializeJsonLd,
  websiteJsonLd,
} from "./structured-data";

describe("구조화 데이터", () => {
  it("직렬화는 `<`를 이스케이프해 script 태그를 닫을 수 없다", () => {
    const text = serializeJsonLd({ name: "</script><b>x" });
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ name: "</script><b>x" });
  });

  it("줄 구분 문자도 이스케이프하되 읽으면 원문이 그대로다", () => {
    const text = serializeJsonLd({ v: "a\u2028b\u2029c" });
    expect(text).not.toMatch(/[\u2028\u2029]/);
    expect(JSON.parse(text)).toEqual({ v: "a\u2028b\u2029c" });
  });

  it("WebSite에 이름·주소·언어가 있다", () => {
    expect(
      websiteJsonLd({ name: "Unravel", url: "https://e.com/", description: "d" }),
    ).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebSite",
      inLanguage: "ko",
    });
  });

  it("BreadcrumbList는 위치가 1부터 이어지고 주소가 절대 주소다", () => {
    const data = breadcrumbJsonLd([
      { name: "홈", path: "/" },
      { name: "문제", path: "/problems" },
    ]);
    const items = data.itemListElement as { position: number; item: string }[];
    expect(items.map((i) => i.position)).toEqual([1, 2]);
    for (const item of items) expect(item.item).toMatch(/^https?:\/\//);
  });

  it("LearningResource는 난이도 이름·태그·무료 여부를 담고 Course를 쓰지 않는다", () => {
    const data = learningResourceJsonLd({
      name: "긴 실",
      description: "설명",
      path: "/problems/thread-total",
      level: 3,
      tags: ["배열", "투 포인터"],
      dateModified: "2026-11-02T00:00:00.000Z",
    });
    expect(data).toMatchObject({
      "@type": "LearningResource",
      educationalLevel: "중급",
      keywords: "배열, 투 포인터",
      isAccessibleForFree: true,
    });
    expect(JSON.stringify(data)).not.toContain("Course");
    expect(String(data.url)).toMatch(/\/problems\/thread-total$/);
  });

  it("페이지마다 정식 주소와 피드 자동 발견 링크를 함께 정한다", () => {
    expect(pageAlternates("/problems")).toEqual({
      canonical: "/problems",
      types: { "application/rss+xml": [{ url: "/feed.xml", title: "Unravel 소식" }] },
    });
  });
});
