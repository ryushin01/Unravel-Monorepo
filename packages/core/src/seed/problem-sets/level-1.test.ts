import { checkProblemSet } from "./check-problems";
import { level1Problems } from "./level-1";

checkProblemSet("Lv.1 시드 문제", level1Problems);

it("Lv.1 파일의 문제는 모두 난이도 1이다", () => {
  expect(level1Problems.every((p) => p.level === 1)).toBe(true);
});
