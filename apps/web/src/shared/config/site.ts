/** 운영 주소. OG 이미지·피드·사이트맵 같은 절대 주소의 기준이다(배포 환경 변수가 없으면 공개 데모 주소). */
export const siteUrl =
  process.env.NEXT_PUBLIC_WEB_URL ?? "https://unravel-web-ryushin01.vercel.app";

export const siteName = "Unravel";
export const siteTitle = "Unravel — 엉킨 문제를 한 단계씩";
export const siteDescription =
  "알고리즘 문제를 브라우저에서 풀고, 단계별 텍스트 해설로 한 가닥씩 풀어내는 학습·코딩 테스트 서비스";

/** 피드 이름. 페이지 `<head>`의 자동 발견 링크와 피드 제목에 같이 쓴다. */
export const feedTitle = "Unravel 소식";
export const feedPath = "/feed.xml";

/** 상대 경로를 운영 주소 기준 절대 주소로 바꾼다. */
export function absoluteUrl(path: string): string {
  return new URL(path, siteUrl).toString();
}
