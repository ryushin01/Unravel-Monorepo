import type { ContentDoc, Editorial, Language } from "@unravel/domain";
import type { ReactNode } from "react";
import { renderContent } from "./content";
import { renderMarkdown } from "./render";

/** 화면이 받는 미리 그린 문제 본문. @unravel/ui의 StepView·EditorialView와 같은 모양이다. */
export type RenderedProblem = {
  statement: ReactNode;
  steps: { title: string; content: ReactNode }[];
  editorial:
    | (Omit<Editorial, "approach" | "keyIdea" | "modelAnswers"> & {
        approach: ReactNode;
        keyIdea: ReactNode;
        modelAnswers: { language: Language; content: ReactNode }[];
      })
    | null;
};

type ProblemContent = {
  statement: ContentDoc;
  steps: { title: string; body: ContentDoc }[];
  editorial: Editorial | null;
};

/** 코드 문자열을 마크다운 펜스로 감싼다(코드 속 백틱보다 긴 펜스). */
export function fenced(code: string, language: string): string {
  const longest = Math.max(0, ...[...code.matchAll(/`{3,}/g)].map((m) => m[0].length));
  const fence = "`".repeat(Math.max(3, longest + 1));
  return `${fence}${language}\n${code.replace(/\n$/, "")}\n${fence}`;
}

/**
 * 문제 설명(h3부터)·단계별 해설(h4부터)·모범 답안 해설(h5부터)을 한 번에 그린다.
 * 제목 id는 문서마다 접두사를 달리해 한 페이지 안에서 겹치지 않는다.
 */
export async function renderProblem(problem: ProblemContent): Promise<RenderedProblem> {
  const { editorial } = problem;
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
    editorial:
      editorial && rendered
        ? { ...editorial, approach: rendered[0], keyIdea: rendered[1], modelAnswers: rendered[2] }
        : null,
  };
}
