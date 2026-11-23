import type { ProblemSummary } from "@unravel/domain";
import type { MetadataRoute } from "next";
import { getCatalog } from "@/entities/problem/index.server";
import { absoluteUrl } from "@/shared/config";

/** 검색에 내놓을 공개 주소: 첫 화면, 문제 목록, 공개된 문제 상세. 로그인·응시·기업 화면은 넣지 않는다. */
export function buildSitemap(problems: ProblemSummary[]): MetadataRoute.Sitemap {
  const newest = problems.reduce<Date | undefined>((latest, problem) => {
    const at = new Date(problem.updatedAt);
    return !latest || at > latest ? at : latest;
  }, undefined);
  return [
    { url: absoluteUrl("/"), lastModified: newest, changeFrequency: "monthly", priority: 1 },
    {
      url: absoluteUrl("/problems"),
      lastModified: newest,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...problems.map((problem) => ({
      url: absoluteUrl(`/problems/${problem.slug}`),
      lastModified: new Date(problem.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap(await getCatalog());
}
