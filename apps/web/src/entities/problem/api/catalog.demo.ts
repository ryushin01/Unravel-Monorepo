import type { ProblemFilter, ProblemSummary } from "@unravel/domain";
import { api } from "@/shared/api/index.server";

// 정적 데모 빌드에서 catalog.ts 대신 쓰인다. 'use cache'(Cache Components) 없이 브라우저 안의 서비스를 바로 부른다.

export async function getCatalog(filter: ProblemFilter = {}): Promise<ProblemSummary[]> {
  return api().listProblems(filter);
}

export async function getProblemMeta(
  slug: string,
): Promise<{ title: string; summary: string } | null> {
  try {
    const problem = await api().getProblem(slug);
    return { title: problem.title, summary: problem.summary };
  } catch {
    return null;
  }
}
