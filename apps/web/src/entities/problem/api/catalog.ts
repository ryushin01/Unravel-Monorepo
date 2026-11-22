import type { ProblemFilter, ProblemSummary } from "@unravel/domain";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/shared/api/index.server";

/** 공개 문제 목록. 누구에게나 같으므로 몇 분 동안 캐시한다('use cache'). */
export async function getCatalog(filter: ProblemFilter = {}): Promise<ProblemSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("problems");
  return api().listProblems(filter);
}

/** 페이지 제목용 요약. 메타데이터는 Suspense 밖에서 만들어지므로 캐시한 값만 쓴다. */
export async function getProblemMeta(
  slug: string,
): Promise<{ title: string; summary: string } | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("problems");
  try {
    const problem = await api().getProblem(slug);
    return { title: problem.title, summary: problem.summary };
  } catch {
    return null;
  }
}
