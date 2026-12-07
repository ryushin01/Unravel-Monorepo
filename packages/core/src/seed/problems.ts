// 시드 문제를 한곳에 모으는 파일입니다. 난이도별 파일(problem-sets/level-*.ts)에서 20개씩 가져와 100개로 잇습니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 각 난이도 파일의 테스트(level-*.test.ts)가 기준 풀이·모범 답안·해설 코드로 기대값을 다시 확인합니다.
import { draftProblem } from "./problem-sets/draft";
import { level1Problems } from "./problem-sets/level-1";
import { level2Problems } from "./problem-sets/level-2";
import { level3Problems } from "./problem-sets/level-3";
import { level4Problems } from "./problem-sets/level-4";
import { level5Problems } from "./problem-sets/level-5";

// `export type … from`은 타입만 다시 내보냅니다. 다른 파일이 이 파일 하나만 보고 타입까지 쓸 수 있습니다.
export type { SeedProblem } from "./problem-sets/shared";
// 작성 중 문제는 공개 목록(seedProblems)에 넣지 않고 따로 내보냅니다.
export { draftProblem };

// 펼침 연산자(...)로 다섯 배열을 하나로 잇습니다. 입문 → 최상급 순서입니다.
export const seedProblems = [
  ...level1Problems,
  ...level2Problems,
  ...level3Problems,
  ...level4Problems,
  ...level5Problems,
];
