import { checkProblemSet } from "./check-problems";
import { level3Problems } from "./level-3";

checkProblemSet("Lv.3 시드 문제", level3Problems);

it("Lv.3 파일의 문제는 모두 난이도 3이다", () => {
  expect(level3Problems.every((p) => p.level === 3)).toBe(true);
});
