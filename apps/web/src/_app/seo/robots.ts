import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/shared/config";

/** 로그인이 필요한 화면, 채점 워커, API, Storybook 미리보기는 크롤링하지 않는다. */
export const DISALLOWED_PATHS = [
  "/api/",
  "/judge/",
  "/storybook/",
  "/login",
  "/me",
  "/company",
  "/tests",
];

export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}
