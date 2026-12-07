// RSS 피드(XML 문서)를 문자열로 만드는 순수 함수들입니다. 네트워크나 DB를 쓰지 않아 테스트하기 쉽습니다.
// 피드에 실리는 글 하나입니다.
export type FeedItem = {
  title: string;
  // 사람이 읽는 페이지의 절대 주소입니다.
  link: string;
  // 바뀌지 않는 고유 값입니다. 피드 리더는 이 값으로 "이미 본 글"을 가립니다. 주소가 곧 고유 값이면 link와 같게 둡니다.
  guid: string;
  // guid가 실제로 열 수 있는 주소인지 여부입니다.
  guidIsLink?: boolean;
  // 꾸밈이 없는 순수 텍스트입니다.
  description: string;
  pubDate?: Date;
  categories?: string[];
};

// 피드 전체(채널)입니다.
export type FeedChannel = {
  title: string;
  // 사이트 첫 화면의 절대 주소입니다.
  link: string;
  // 이 피드 자신의 절대 주소입니다.
  selfUrl: string;
  description: string;
  language: string;
  items: FeedItem[];
};

// XML 1.0이 허용하는 문자(탭·줄바꿈·일반 글자)만 남깁니다.
// 제어 문자는 어떤 이스케이프로도 XML에 넣을 수 없어서, 하나라도 섞이면 피드 리더가 문서 전체를 읽지 못합니다.
function stripInvalidXmlChars(text: string): string {
  let out = "";
  // for...of는 이모지 같은 4바이트 글자도 한 글자로 꺼냅니다(text[i]는 반으로 쪼갭니다).
  for (const char of text) {
    // 글자의 유니코드 번호를 얻습니다.
    const code = char.codePointAt(0) ?? 0;
    // XML 명세가 허용하는 범위에 드는지 확인합니다.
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

// XML에 넣을 수 없는 문자를 지운 뒤, 태그로 오해될 수 있는 특수 문자를 안전한 표기로 바꿉니다.
export function escapeXml(text: string): string {
  // &를 가장 먼저 바꿔야 합니다. 나중에 바꾸면 앞에서 만든 &lt;의 &까지 다시 바뀝니다.
  return stripInvalidXmlChars(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// <이름>값</이름> 한 줄을 만듭니다. 값은 항상 이스케이프합니다.
function tag(name: string, value: string): string {
  return `<${name}>${escapeXml(value)}</${name}>`;
}

// 날짜 있는 항목을 최신순으로, 날짜 없는 항목은 그 뒤에 원래 순서대로 놓습니다.
function byNewest(items: FeedItem[]): FeedItem[] {
  // 먼저 원래 자리를 함께 묶어 둡니다(map). 날짜가 같을 때 원래 순서를 지키는 데 씁니다.
  // 정렬한 뒤 마지막 map에서 묶음을 풀어 항목만 남깁니다.
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const at = a.item.pubDate?.getTime();
      const bt = b.item.pubDate?.getTime();
      // 둘 다 날짜가 있으면 최신이 먼저, 같으면 원래 순서입니다. ||는 앞이 0일 때만 뒤를 봅니다.
      if (at !== undefined && bt !== undefined) return bt - at || a.index - b.index;
      // 한쪽만 날짜가 있으면 날짜 있는 쪽이 먼저입니다.
      if (at !== undefined) return -1;
      if (bt !== undefined) return 1;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

// RSS 2.0 문서를 만듭니다. 항목은 최신순이고, lastBuildDate는 "지금 시각"이 아니라 가장 새 항목의 날짜입니다.
// 지금 시각을 넣으면 요청마다 문서가 달라져 캐시가 소용없어집니다.
export function buildRssFeed(channel: FeedChannel): string {
  const items = byNewest(channel.items);
  // 날짜가 있는 첫 항목이 가장 새 글입니다.
  const newest = items.find((item) => item.pubDate)?.pubDate;
  const body = items
    .map((item) =>
      [
        "    <item>",
        `      ${tag("title", item.title)}`,
        `      ${tag("link", item.link)}`,
        // guid가 열 수 있는 주소이면 isPermaLink="true"로 알립니다.
        `      <guid isPermaLink="${item.guidIsLink ? "true" : "false"}">${escapeXml(item.guid)}</guid>`,
        // 날짜가 없으면 null을 넣어 두고 아래에서 걸러 냅니다.
        item.pubDate ? `      ${tag("pubDate", item.pubDate.toUTCString())}` : null,
        `      ${tag("description", item.description)}`,
        // 분류는 여러 개일 수 있어 펼쳐 넣습니다.
        ...(item.categories ?? []).map((category) => `      ${tag("category", category)}`),
        "    </item>",
      ]
        // null인 줄을 뺍니다. (line): line is string은 "걸러 낸 뒤에는 문자열뿐"이라고 TypeScript에 알려 주는 타입 가드입니다.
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
    // 피드가 자기 주소를 알려 주는 줄입니다. 검증기가 권하는 항목입니다.
    `    <atom:link href="${escapeXml(channel.selfUrl)}" rel="self" type="application/rss+xml" />`,
    body,
    "  </channel>",
    "</rss>",
    // 마지막 빈 문자열은 파일 끝에 줄바꿈 하나를 남기려는 것입니다.
    "",
  ]
    .filter((line): line is string => line !== null)
    .join("\n");
}
