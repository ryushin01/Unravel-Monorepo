// 정적 데모 빌드에서 catalog.ts 대신 쓰이는 파일입니다.
// 브라우저에는 "use cache"(서버 캐시)가 없으므로 브라우저 안의 서비스를 그대로 부릅니다. 함수 이름과 모양은 catalog.ts와 같습니다.
import type { ProblemFilter, ProblemSummary } from "@unravel/domain";
import { api } from "@/shared/api/index.server";

// 공개 문제 목록을 읽습니다. 필터를 주지 않으면 빈 객체가 기본값입니다.
export async function getCatalog(filter: ProblemFilter = {}): Promise<ProblemSummary[]> {
  return api().listProblems(filter);
}

// 문서 제목에 쓸 요약입니다. 없는 문제면 null입니다.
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
