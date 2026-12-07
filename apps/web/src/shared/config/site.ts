// 사이트 이름·소개·주소처럼 여러 곳에서 같은 글자를 써야 하는 값을 모아 둡니다.
// 운영 주소입니다. OG 이미지·피드·사이트맵에 들어가는 절대 주소의 기준입니다(배포 환경 변수가 없으면 공개 데모 주소).
export const siteUrl = process.env.NEXT_PUBLIC_WEB_URL ?? "https://unravel-web-ryushin01.pages.dev";

export const siteName = "Unravel";
export const siteTitle = "Unravel — 엉킨 문제를 한 단계씩";
export const siteDescription =
  "알고리즘 문제를 브라우저에서 풀고, 단계별 텍스트 해설로 한 가닥씩 풀어내는 학습·코딩 테스트 서비스";

// 피드 이름입니다. 페이지 <head>의 자동 발견 링크와 피드 제목에 같은 글자를 씁니다.
export const feedTitle = "Unravel 소식";
export const feedPath = "/feed.xml";

// 상대 경로("/problems")를 운영 주소 기준 절대 주소로 바꿉니다.
export function absoluteUrl(path: string): string {
  // new URL(경로, 기준)은 기준 주소에 경로를 올바르게 이어 붙입니다. 슬래시가 겹치거나 빠지는 실수가 없습니다.
  return new URL(path, siteUrl).toString();
}
