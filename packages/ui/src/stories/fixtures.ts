import { codeBlock, doc, h, p, type Step, t, ul } from "@unravel/domain";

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
