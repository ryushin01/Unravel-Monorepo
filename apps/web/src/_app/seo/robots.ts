// 검색 로봇에게 읽어도 되는 곳과 읽지 말아야 할 곳을 알려 주는 robots.txt의 내용입니다.
import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/shared/config";

// 로그인이 필요한 화면, 채점 워커, API, Storybook 미리보기는 검색에 나올 필요가 없어 막습니다.
export const DISALLOWED_PATHS = [
  "/api/",
  "/judge/",
  "/storybook/",
  "/login",
  "/me",
  "/company",
  "/tests",
];

// 테스트에서 내용을 확인할 수 있도록 만드는 함수를 따로 둡니다.
export function buildRobots(): MetadataRoute.Robots {
  return {
    // 모든 로봇(*)에게 사이트 전체를 허용하되 위 목록만 막고, 주소 목록(sitemap) 위치를 알려 줍니다.
    rules: [{ userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

// Next.js가 부르는 기본 내보내기입니다.
export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}
