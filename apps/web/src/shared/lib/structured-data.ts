import { type Level, levelLabel } from "@unravel/domain";
import type { Metadata } from "next";
import { absoluteUrl, feedPath, feedTitle } from "@/shared/config";

type JsonLdData = Record<string, unknown>;

/** `<script type="application/ld+json">`에 넣을 문자열. `<`와 줄 구분 문자를 이스케이프해 스크립트 태그를 깨뜨릴 수 없게 한다. */
export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function websiteJsonLd(input: {
  name: string;
  url: string;
  description: string;
}): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: input.name,
    url: input.url,
    description: input.description,
    inLanguage: "ko",
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

/** 문제 한 개를 학습 자료(LearningResource)로 설명한다. Google의 Course 리치 결과는 중단되어 쓰지 않는다. */
export function learningResourceJsonLd(input: {
  name: string;
  description: string;
  path: string;
  level: Level;
  tags: string[];
  dateModified: string;
}): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    inLanguage: "ko",
    learningResourceType: "연습 문제",
    educationalLevel: levelLabel[input.level],
    keywords: input.tags.join(", "),
    isAccessibleForFree: true,
    dateModified: input.dateModified,
    isPartOf: { "@type": "WebSite", name: "Unravel", url: absoluteUrl("/") },
  };
}

/** 정식 주소와 피드 자동 발견 링크. 하위 페이지가 `alternates`를 정하면 부모 값을 덮어쓰므로 페이지마다 이걸 쓴다. */
export function pageAlternates(path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: path,
    types: { "application/rss+xml": [{ url: feedPath, title: feedTitle }] },
  };
}
