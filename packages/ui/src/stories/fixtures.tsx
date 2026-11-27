import { codeBlock, doc, h, p, t, ul } from "@unravel/domain";
import type { Root } from "hast";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import type { ReactNode } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import type { EditorialView } from "../components/editorial-reveal";
import type { StepView } from "../components/step-reveal";
import rendered from "./markdown.generated.json";

/** Tiptap 편집기(학습 노트) 스토리용 문서 */
export const sampleDoc = doc(
  p("실 한 가닥을 문자열로 적었습니다. ", t("o", "code"), "는 엉킨 부분입니다."),
  h(3, "입력"),
  ul([t("rope", "code"), ": '-'와 'o'로 된 문자열"]),
  codeBlock("function solution(rope) {\n  return rope.split('-').filter(Boolean).length;\n}"),
);

function isRoot(value: unknown): value is Root {
  return (
    typeof value === "object" &&
    value !== null &&
    "type" in value &&
    value.type === "root" &&
    "children" in value &&
    Array.isArray(value.children)
  );
}

/** 마크다운 파이프라인 결과(markdown.generated.json, @unravel/markdown이 만듦)를 React 요소로 */
function view(key: keyof typeof rendered): ReactNode {
  const tree: unknown = rendered[key];
  return isRoot(tree) ? toJsxRuntime(tree, { Fragment, jsx, jsxs }) : null;
}

/** 수식·표·코드 블록·제목 앵커가 모두 들어간 문제 설명 */
export const sampleStatement = view("statement");

export const sampleSteps: StepView[] = [
  { title: "문제 다시 읽기", content: view("step1") },
  { title: "풀이 방법 고르기", content: view("step2") },
  { title: "코드와 복잡도", content: view("step3") },
];

export const sampleEditorial: EditorialView = {
  approach: view("approach"),
  keyIdea: view("keyIdea"),
  timeComplexity: "O(n)",
  spaceComplexity: "O(1)",
  complexityNote: "원소마다 한 번씩만 봅니다.",
  pitfalls: ["> 로 비교해 경계값을 빼먹습니다.", "빈 배열에서 reduce 초깃값을 주지 않습니다."],
  modelAnswers: [{ language: "javascript", content: view("answer") }],
};
