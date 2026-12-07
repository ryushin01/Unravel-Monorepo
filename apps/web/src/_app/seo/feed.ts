// RSS 피드(/feed.xml)를 만드는 파일입니다. 구독 프로그램이 이 주소를 주기적으로 읽어 새 문제와 릴리스 소식을 알려 줍니다.
import type { ProblemSummary } from "@unravel/domain";
import { levelLabel } from "@unravel/domain";
import { getCatalog } from "@/entities/problem/index.server";
import { type Release, releases } from "@/entities/release";
import { absoluteUrl, feedPath, feedTitle, siteDescription } from "@/shared/config";
import { buildRssFeed, type FeedChannel, type FeedItem } from "@/shared/lib";

// 피드에 싣는 항목 수의 한도입니다. 너무 길면 구독 프로그램이 읽기 무겁습니다.
const MAX_ITEMS = 50;

// 릴리스 한 건을 피드 항목으로 바꿉니다.
function releaseItem(release: Release): FeedItem {
  return {
    title: `Unravel ${release.version} 릴리스`,
    link: absoluteUrl("/"),
    // guid는 항목의 고유 이름입니다. 구독 프로그램이 "이미 본 글인지"를 이 값으로 가립니다.
    guid: `unravel:release:${release.version}`,
    description: release.summary || `Unravel ${release.version}`,
    // 릴리스는 그날 0시(UTC)로 봅니다. 같은 날 릴리스가 여럿이면 시각이 같아져 입력 순서(최신이 위)가 그대로 지켜집니다.
    pubDate: new Date(`${release.date}T00:00:00Z`),
    categories: ["릴리스"],
  };
}

// 문제 한 건을 피드 항목으로 바꿉니다. 제목·한 줄 소개·난이도·태그만 싣고, 해설과 참고 풀이는 싣지 않습니다.
function problemItem(problem: ProblemSummary): FeedItem {
  const link = absoluteUrl(`/problems/${problem.slug}`);
  return {
    title: `[${levelLabel[problem.level]}] ${problem.title}`,
    link,
    guid: link,
    // 문제는 주소 자체가 고유하므로 guid로 주소를 쓰고, "이 guid는 링크"라고 표시합니다.
    guidIsLink: true,
    description: problem.summary,
    pubDate: new Date(problem.updatedAt),
    categories: [levelLabel[problem.level], ...problem.tags],
  };
}

// 문제 목록과 릴리스 목록을 받아 피드 전체(채널)를 만드는 순수 함수입니다. 테스트하기 쉽도록 데이터를 읽는 일과 나눠 두었습니다.
export function toFeedChannel(problems: ProblemSummary[], history: Release[]): FeedChannel {
  // 릴리스 항목과 공개된 문제 항목을 한 배열로 합칩니다. ...은 배열을 펼쳐 넣는 문법입니다.
  const items = [
    ...history.map(releaseItem),
    ...problems.filter((p) => p.published).map(problemItem),
  ];
  return {
    title: feedTitle,
    link: absoluteUrl("/"),
    selfUrl: absoluteUrl(feedPath),
    description: `${siteDescription}. 공개된 문제와 릴리스 소식을 전합니다.`,
    language: "ko",
    // 최신 글이 위로 오게 날짜로 정렬하고, 한도만큼만 남깁니다. 날짜가 없으면 0으로 보아 맨 아래로 보냅니다.
    items: items
      .sort((a, b) => (b.pubDate?.getTime() ?? 0) - (a.pubDate?.getTime() ?? 0))
      .slice(0, MAX_ITEMS),
  };
}

// /feed.xml 요청에 답하는 함수입니다. app/feed.xml/route.ts가 이 함수를 다시 내보냅니다.
export async function GET() {
  // 공개 문제 목록(캐시됨)과 릴리스 목록으로 XML 글자를 만듭니다.
  const xml = buildRssFeed(toFeedChannel(await getCatalog(), releases));
  return new Response(xml, {
    headers: {
      // 응답이 RSS(XML)이고 글자는 UTF-8이라고 알려 줍니다.
      "Content-Type": "application/rss+xml; charset=utf-8",
      // 브라우저는 캐시하지 않고(max-age=0), CDN은 1시간 동안 같은 응답을 쓰며(s-maxage), 그 뒤 하루 동안은 옛 응답을 주면서 뒤에서 새로 만듭니다.
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
