import type { ProblemSummary } from "@unravel/domain";
import { levelLabel } from "@unravel/domain";
import { getCatalog } from "@/entities/problem/index.server";
import { type Release, releases } from "@/entities/release";
import { absoluteUrl, feedPath, feedTitle, siteDescription } from "@/shared/config";
import { buildRssFeed, type FeedChannel, type FeedItem } from "@/shared/lib";

const MAX_ITEMS = 50;

/** 릴리스는 그날 0시(UTC)로 본다. 같은 날 여러 릴리스는 같은 시각이 되어 입력 순서(최신 위)를 지킨다. */
function releaseItem(release: Release): FeedItem {
  return {
    title: `Unravel ${release.version} 릴리스`,
    link: absoluteUrl("/"),
    guid: `unravel:release:${release.version}`,
    description: release.summary || `Unravel ${release.version}`,
    pubDate: new Date(`${release.date}T00:00:00Z`),
    categories: ["릴리스"],
  };
}

/** 공개된 문제만, 제목·한 줄 소개·난이도·태그만 싣는다. 해설과 참고 풀이는 피드에 담지 않는다. */
function problemItem(problem: ProblemSummary): FeedItem {
  const link = absoluteUrl(`/problems/${problem.slug}`);
  return {
    title: `[${levelLabel[problem.level]}] ${problem.title}`,
    link,
    guid: link,
    guidIsLink: true,
    description: problem.summary,
    pubDate: new Date(problem.updatedAt),
    categories: [levelLabel[problem.level], ...problem.tags],
  };
}

export function toFeedChannel(problems: ProblemSummary[], history: Release[]): FeedChannel {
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
    items: items
      .sort((a, b) => (b.pubDate?.getTime() ?? 0) - (a.pubDate?.getTime() ?? 0))
      .slice(0, MAX_ITEMS),
  };
}

export async function GET() {
  const xml = buildRssFeed(toFeedChannel(await getCatalog(), releases));
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
