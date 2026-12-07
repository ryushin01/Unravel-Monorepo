// 검색 로봇에게 주는 안내(/robots.txt)입니다.
import type { MetadataRoute } from "next";

// 운영자 전용 백오피스는 검색에 내놓지 않습니다. 모든 로봇(*)에게 전체(/)를 막고, 페이지 머리말에도 noindex를 넣어 두 겹으로 막습니다.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
