import { checkProblemSet } from "./check-problems";
import { level5Problems } from "./level-5";

checkProblemSet("Lv.5 시드 문제", level5Problems);

it("Lv.5 파일의 문제는 모두 난이도 5이다", () => {
  expect(level5Problems.every((p) => p.level === 5)).toBe(true);
});
