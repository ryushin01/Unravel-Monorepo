// 문제 하나의 모든 본문(문제 설명, 단계별 해설, 모범 답안 해설)을 한 번에 그립니다.
import type { ContentDoc, Editorial, Language } from "@unravel/domain";
import type { ReactNode } from "react";
import { renderContent } from "./content";
import { renderMarkdown } from "./render";

// 화면이 받는 "미리 그린 문제 본문"입니다. @unravel/ui의 StepView·EditorialView와 같은 모양입니다.
export type RenderedProblem = {
  statement: ReactNode;
  steps: { title: string; content: ReactNode }[];
  editorial: // Omit은 타입에서 일부 칸을 뺍니다. 마크다운이던 칸을 빼고, 같은 이름의 "그려진 요소" 칸을 더합니다.
    | (Omit<Editorial, "approach" | "keyIdea" | "modelAnswers"> & {
        approach: ReactNode;
        keyIdea: ReactNode;
        modelAnswers: { language: Language; content: ReactNode }[];
      })
    | null;
};

// 그릴 때 필요한 문제의 칸만 적은 타입입니다.
type ProblemContent = {
  statement: ContentDoc;
  steps: { title: string; body: ContentDoc }[];
  editorial: Editorial | null;
};

// 코드 글자를 마크다운 코드 블록으로 감쌉니다. 코드 안에 ```가 있으면 그보다 긴 백틱 줄로 감싸야 깨지지 않습니다.
export function fenced(code: string, language: string): string {
  const longest = Math.max(0, ...[...code.matchAll(/`{3,}/g)].map((m) => m[0].length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return `${fence}${language}\n${code.replace(/\n$/, "")}\n${fence}`;
}

// 문제 설명(제목은 h3부터)·단계별 해설(h4부터)·모범 답안 해설(h5부터)을 그립니다.
// 제목 id는 문서마다 접두사를 달리해 한 페이지 안에서 겹치지 않게 합니다.
export async function renderProblem(problem: ProblemContent): Promise<RenderedProblem> {
  const { editorial } = problem;
  // 셋을 동시에 그립니다. 안쪽의 Promise.all은 단계들과 해설의 조각들을 다시 동시에 그립니다.
  const [statement, steps, rendered] = await Promise.all([
    renderContent(problem.statement, { idPrefix: "statement", headingOffset: 1 }),
    Promise.all(
      problem.steps.map(async (step, index) => ({
        title: step.title,
        content: await renderContent(step.body, {
          idPrefix: `step-${index + 1}`,
          headingOffset: 2,
        }),
      })),
    ),
    // 해설이 없는 문제면 null입니다.
    editorial
      ? Promise.all([
          renderContent(editorial.approach, { idPrefix: "approach", headingOffset: 3 }),
          renderContent(editorial.keyIdea, { idPrefix: "key-idea", headingOffset: 3 }),
          Promise.all(
            editorial.modelAnswers.map(async (answer) => ({
              language: answer.language,
              content: await renderMarkdown(fenced(answer.code, answer.language), {
                idPrefix: `answer-${answer.language}`,
              }),
            })),
          ),
        ])
      : null,
  ]);
  return {
    statement,
    steps,
    // 해설이 있을 때만, 그려진 조각을 원래 해설 정보에 끼워 돌려줍니다.
    editorial:
      editorial && rendered
        ? { ...editorial, approach: rendered[0], keyIdea: rendered[1], modelAnswers: rendered[2] }
        : null,
  };
}
