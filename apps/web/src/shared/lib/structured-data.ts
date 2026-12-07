// 검색 엔진이 읽는 구조화 데이터(JSON-LD)와 정식 주소(canonical)를 만드는 함수들입니다.
// JSON-LD는 "이 페이지는 학습 자료이고 난이도는 무엇이다" 같은 사실을 기계가 읽는 모양으로 적은 것입니다.
import { type Level, levelLabel } from "@unravel/domain";
import type { Metadata } from "next";
import { absoluteUrl, feedPath, feedTitle } from "@/shared/config";

// 구조화 데이터 하나의 모양입니다. 키는 문자열이고 값은 무엇이든 될 수 있습니다.
type JsonLdData = Record<string, unknown>;

// <script type="application/ld+json">에 넣을 문자열을 만듭니다.
// 데이터에 "</script>"가 들어 있으면 스크립트 태그가 일찍 닫혀 버립니다. <를 유니코드 표기로 바꿔 그런 일을 막습니다.
export function serializeJsonLd(data: JsonLdData): string {
  // U+2028·U+2029는 자바스크립트에서 줄바꿈으로 취급되어 문자열을 깨뜨릴 수 있어 함께 바꿉니다.
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

// 사이트 전체를 설명하는 데이터입니다(첫 화면에 넣습니다).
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

// 빵부스러기(현재 위치 경로)입니다. 검색 결과에 "Unravel > 문제 > 제목"처럼 보이게 합니다.
export function breadcrumbJsonLd(trail: { name: string; path: string }[]): JsonLdData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      // 순번은 1부터 셉니다.
      position: index + 1,
      name: crumb.name,
      // 주소는 절대 주소여야 합니다.
      item: absoluteUrl(crumb.path),
    })),
  };
}

// 문제 하나를 학습 자료(LearningResource)로 설명합니다. Google의 Course 리치 결과는 중단되어 쓰지 않습니다.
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

// 정식 주소와 피드 자동 발견 링크를 만듭니다.
// Next.js에서는 하위 페이지가 alternates를 정하면 부모(레이아웃)의 값을 통째로 덮어씁니다. 그래서 페이지마다 이 함수로 피드 링크까지 다시 넣습니다.
export function pageAlternates(path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: path,
    types: { "application/rss+xml": [{ url: feedPath, title: feedTitle }] },
  };
}
