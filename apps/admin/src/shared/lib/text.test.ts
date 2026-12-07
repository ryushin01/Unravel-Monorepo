import { splitList, splitWords } from "./text";

describe("글자 도우미", () => {
  it("문장을 낱말로 나누고 시작 위치와 순번을 붙인다", () => {
    expect(splitWords("실 한 가닥 한 가닥")).toEqual([
      { word: "실", at: 0, order: 0 },
      { word: "한", at: 2, order: 1 },
      { word: "가닥", at: 4, order: 2 },
      { word: "한", at: 7, order: 3 },
      { word: "가닥", at: 9, order: 4 },
    ]);
  });

  it("구분자로 이은 글에서 공백과 빈 항목을 걸러 낸다", () => {
    expect(splitList(" 배열, 스택 ,, 큐 ", ",")).toEqual(["배열", "스택", "큐"]);
    expect(splitList("첫 줄\n\n  둘째 줄  \n", "\n")).toEqual(["첫 줄", "둘째 줄"]);
    expect(splitList("", ",")).toEqual([]);
  });
});
