import { draftProblem } from "./problem-sets/draft";
import { level1Problems } from "./problem-sets/level-1";
import { level2Problems } from "./problem-sets/level-2";
import { level3Problems } from "./problem-sets/level-3";
import { level4Problems } from "./problem-sets/level-4";
import { level5Problems } from "./problem-sets/level-5";

export type { SeedProblem } from "./problem-sets/shared";
export { draftProblem };

// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 난이도별 파일(problem-sets/level-*.ts)에 나눠 두었고, 각 파일의 테스트가 참고 풀이·모범 답안으로 다시 확인한다.
export const seedProblems = [
  ...level1Problems,
  ...level2Problems,
  ...level3Problems,
  ...level4Problems,
  ...level5Problems,
];
