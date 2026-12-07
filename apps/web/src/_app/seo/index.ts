// 검색·구독용 파일(RSS 피드, robots.txt, sitemap.xml)을 만드는 함수의 공개 목록입니다.
// 이름이 겹치지 않도록 feed의 GET은 feedGET으로 바꿔 내보냅니다.
export { GET as feedGET, toFeedChannel } from "./feed";
export { buildRobots, default as robots } from "./robots";
export { buildSitemap, default as sitemap } from "./sitemap";
