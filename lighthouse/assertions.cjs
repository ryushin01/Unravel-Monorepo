// 카테고리 점수의 최솟값. 1.6.2 CI(ubuntu, 데스크톱 설정, 1회 측정) 값을 기준선으로 두었다.
// 쪽마다 점수가 달라 앱마다 가장 낮은 쪽의 값을 쓰고, 성능은 실행마다 흔들리므로 측정값에서 0.1 낮췄다.
//   유저 웹: / 0.98·1·1·1, /problems 0.76·1·1·1, /problems/long-threads 0.99·0.99·0.96·0.91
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
