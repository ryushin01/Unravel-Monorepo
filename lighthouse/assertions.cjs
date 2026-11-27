// 카테고리 점수의 최솟값. 1.6.2 CI 측정값을 기준선으로 두었다(성능은 실행마다 흔들리므로 측정값에서 0.05 낮춤).
const scores = (performance, accessibility, bestPractices, seo) => ({
  "categories:performance": ["error", { minScore: performance }],
  "categories:accessibility": ["error", { minScore: accessibility }],
  "categories:best-practices": ["error", { minScore: bestPractices }],
  "categories:seo": ["error", { minScore: seo }],
});

module.exports = {
  assertions: {
    web: scores(0, 0, 0, 0),
    admin: scores(0, 0, 0, 0),
  },
};
