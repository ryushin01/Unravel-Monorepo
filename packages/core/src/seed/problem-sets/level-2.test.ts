import { checkProblemSet } from "./check-problems";
import { level2Problems } from "./level-2";

checkProblemSet("Lv.2 시드 문제", level2Problems);

it("Lv.2 파일의 문제는 모두 난이도 2이다", () => {
  expect(level2Problems.every((p) => p.level === 2)).toBe(true);
});
