import { codeBlock, doc, type Editorial, h, p, type Step, t, ul } from "@unravel/domain";

export const sampleDoc = doc(
  p("실 한 가닥을 문자열로 적었습니다. ", t("o", "code"), "는 엉킨 부분입니다."),
  h(3, "입력"),
  ul([t("rope", "code"), ": '-'와 'o'로 된 문자열"]),
  codeBlock("function solution(rope) {\n  return rope.split('-').filter(Boolean).length;\n}"),
);

export const sampleSteps: Step[] = [
  { title: "문제 다시 읽기", body: doc(p("세는 것은 'o' 덩어리의 개수입니다.")) },
  { title: "풀이 방법 고르기", body: doc(p("덩어리의 시작만 셉니다.")) },
  {
    title: "코드와 복잡도",
    body: doc(codeBlock("function solution(rope) {\n  return 0;\n}"), p("O(n)입니다.")),
  },
];

export const sampleEditorial: Editorial = {
  approach: doc(p("배열을 한 번 훑으며 조건에 맞는 값만 합계에 더합니다.")),
  keyIdea: doc(p("'이상'은 경계를 포함합니다. 비교 연산자 하나가 답을 가릅니다.")),
  timeComplexity: "O(n)",
  spaceComplexity: "O(1)",
  complexityNote: "원소마다 한 번씩만 봅니다.",
  pitfalls: ["> 로 비교해 경계값을 빼먹습니다.", "빈 배열에서 reduce 초깃값을 주지 않습니다."],
  modelAnswers: [
    {
      language: "javascript",
      code: "function solution(lengths, k) {\n  let sum = 0;\n  for (const length of lengths) if (length >= k) sum += length;\n  return sum;\n}\n",
    },
  ],
};
