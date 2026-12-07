// 카테고리 점수의 최솟값. 1.6.2 CI(ubuntu, 데스크톱 설정) 측정값을 기준선으로 두었다.
// 쪽마다 점수가 달라 앱마다 가장 낮은 쪽의 값을 쓰고, 성능은 실행마다 흔들리므로(같은 쪽이 0.61~0.76)
// 쪽마다 3번 재서 가장 좋은 값(lhci 기본 optimistic)을 비교하고 측정값에서 0.1 낮췄다.
//   유저 웹: / 0.98·1·1·1, /problems 0.76·1·1·1, 문제 상세 0.99·0.99·0.96·0.91(1.9.0에 문제를 바꾸며 주소만 /problems/short-ends로 고침)
//   백오피스: /login 1·1·1·0.63(로그인 화면은 검색에서 빼려고 noindex)
const scores = (performance, accessibility, bestPractices, seo) => ({
  "categories:performance": ["error", { minScore: performance }],
  "categories:accessibility": ["error", { minScore: accessibility }],
  "categories:best-practices": ["error", { minScore: bestPractices }],
  "categories:seo": ["error", { minScore: seo }],
});

module.exports = {
  assertions: {
    web: scores(0.66, 0.99, 0.96, 0.91),
    admin: scores(0.9, 1, 1, 0.63),
  },
};
