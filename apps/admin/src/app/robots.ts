import type { MetadataRoute } from "next";

/** 운영자 전용 백오피스는 검색에 노출하지 않는다(페이지 메타데이터에도 noindex가 있다). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
