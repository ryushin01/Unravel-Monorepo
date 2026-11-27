import { checkProblemSet } from "./check-problems";
import { level4Problems } from "./level-4";

checkProblemSet("Lv.4 시드 문제", level4Problems);

it("Lv.4 파일의 문제는 모두 난이도 4이다", () => {
  expect(level4Problems.every((p) => p.level === 4)).toBe(true);
});
