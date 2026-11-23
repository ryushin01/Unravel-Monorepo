export type FeedItem = {
  title: string;
  /** 사람이 읽는 페이지 절대 주소 */
  link: string;
  /** 바뀌지 않는 고유 값. 주소가 곧 고유 값이면 link와 같게 둔다. */
  guid: string;
  guidIsLink?: boolean;
  /** 순수 텍스트 */
  description: string;
  pubDate?: Date;
  categories?: string[];
};

export type FeedChannel = {
  title: string;
  /** 사이트 첫 화면 절대 주소 */
  link: string;
  /** 이 피드 자신의 절대 주소 */
  selfUrl: string;
  description: string;
  language: string;
  items: FeedItem[];
};

/** XML 1.0이 허용하는 문자(탭·줄바꿈·일반 글자)만 남긴다. 제어 문자는 어떤 이스케이프로도 XML에 넣을 수 없다. */
function stripInvalidXmlChars(text: string): string {
  let out = "";
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    const valid =
      code === 0x9 ||
      code === 0xa ||
      code === 0xd ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd) ||
      (code >= 0x10000 && code <= 0x10ffff);
    if (valid) out += char;
  }
  return out;
}

/** XML에 넣을 수 없는 문자를 지우고 특수 문자를 이스케이프한다. */
export function escapeXml(text: string): string {
  return stripInvalidXmlChars(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function tag(name: string, value: string): string {
  return `<${name}>${escapeXml(value)}</${name}>`;
}

/** 날짜 있는 항목을 최신순으로, 날짜 없는 항목은 그 뒤에 원래 순서대로 */
function byNewest(items: FeedItem[]): FeedItem[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const at = a.item.pubDate?.getTime();
      const bt = b.item.pubDate?.getTime();
      if (at !== undefined && bt !== undefined) return bt - at || a.index - b.index;
      if (at !== undefined) return -1;
      if (bt !== undefined) return 1;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

/** RSS 2.0 문서. 항목은 최신순이고, lastBuildDate는 가장 새 항목의 날짜(요청마다 바뀌지 않게 한다). */
export function buildRssFeed(channel: FeedChannel): string {
  const items = byNewest(channel.items);
  const newest = items.find((item) => item.pubDate)?.pubDate;
  const body = items
    .map((item) =>
      [
        "    <item>",
        `      ${tag("title", item.title)}`,
        `      ${tag("link", item.link)}`,
        `      <guid isPermaLink="${item.guidIsLink ? "true" : "false"}">${escapeXml(item.guid)}</guid>`,
        item.pubDate ? `      ${tag("pubDate", item.pubDate.toUTCString())}` : null,
        `      ${tag("description", item.description)}`,
        ...(item.categories ?? []).map((category) => `      ${tag("category", category)}`),
        "    </item>",
      ]
        .filter((line): line is string => line !== null)
        .join("\n"),
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    ${tag("title", channel.title)}`,
    `    ${tag("link", channel.link)}`,
    `    ${tag("description", channel.description)}`,
    `    ${tag("language", channel.language)}`,
    newest ? `    ${tag("lastBuildDate", newest.toUTCString())}` : null,
    `    <atom:link href="${escapeXml(channel.selfUrl)}" rel="self" type="application/rss+xml" />`,
    body,
    "  </channel>",
    "</rss>",
    "",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
