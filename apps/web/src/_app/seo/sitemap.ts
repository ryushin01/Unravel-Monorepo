// 검색 엔진에 알려 줄 공개 주소 목록(sitemap.xml)입니다. 첫 화면, 문제 목록, 공개된 문제 상세만 넣고 로그인·응시·기업 화면은 넣지 않습니다.
import type { ProblemSummary } from "@unravel/domain";
import type { MetadataRoute } from "next";
import { getCatalog } from "@/entities/problem/index.server";
import { absoluteUrl } from "@/shared/config";

// 문제 목록을 받아 주소 목록을 만드는 순수 함수입니다.
export function buildSitemap(problems: ProblemSummary[]): MetadataRoute.Sitemap {
  // 문제들 가운데 가장 최근에 바뀐 날짜를 찾습니다. reduce는 배열을 훑으며 값 하나로 모으는 함수입니다.
  const newest = problems.reduce<Date | undefined>((latest, problem) => {
    const at = new Date(problem.updatedAt);
    // 아직 고른 날짜가 없거나 이번 날짜가 더 최근이면 이번 날짜로 바꿉니다.
    return !latest || at > latest ? at : latest;
  }, undefined);
  return [
    // 첫 화면입니다. priority는 "사이트 안에서 얼마나 중요한지"를 0~1로 알려 주는 참고값입니다.
    { url: absoluteUrl("/"), lastModified: newest, changeFrequency: "monthly", priority: 1 },
    // 문제 목록은 새 문제가 올라오므로 더 자주(weekly) 바뀐다고 알려 줍니다.
    {
      url: absoluteUrl("/problems"),
      lastModified: newest,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    // 공개된 문제마다 주소 하나씩을 더합니다.
    ...problems.map((problem) => ({
      url: absoluteUrl(`/problems/${problem.slug}`),
      lastModified: new Date(problem.updatedAt),
      // as const는 "monthly"를 일반 string이 아니라 정해진 글자 그대로의 타입으로 고정합니다(Next.js 타입이 정해진 글자만 받습니다).
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

// Next.js가 부르는 기본 내보내기입니다. 공개 문제 목록(캐시됨)을 읽어 넘깁니다.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getCatalog());
}
