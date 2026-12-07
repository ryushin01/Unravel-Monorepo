// 공개 문제 목록과 문제 제목을 읽는 서버 함수입니다. Next.js 16의 Cache Components("use cache")로 결과를 캐시합니다.
import type { ProblemFilter, ProblemSummary } from "@unravel/domain";
// cacheLife는 캐시를 얼마나 오래 둘지, cacheTag는 나중에 한꺼번에 지울 때 쓸 이름표를 정합니다.
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/shared/api/index.server";

// 공개 문제 목록입니다. 누구에게나 같은 내용이라 캐시해도 안전합니다.
export async function getCatalog(filter: ProblemFilter = {}): Promise<ProblemSummary[]> {
  // "use cache"는 "이 함수의 결과를 인자별로 기억해 두라"는 지시문입니다. 반드시 함수 본문 첫 줄에 적습니다.
  "use cache";
  // 몇 분 동안만 기억합니다. 새 문제가 공개되면 길어도 몇 분 안에 목록에 나타납니다.
  cacheLife("minutes");
  // "problems"라는 이름표를 붙여 둡니다. revalidateTag("problems")로 바로 지울 수 있습니다.
  cacheTag("problems");
  return api().listProblems(filter);
}

// 페이지 제목(<title>)에 쓸 요약입니다.
// 메타데이터는 Suspense 바깥에서 만들어지므로, 요청마다 달라지는 값이 아니라 캐시한 값만 써야 화면이 막히지 않습니다.
export async function getProblemMeta(
  slug: string,
): Promise<{ title: string; summary: string } | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("problems");
  // 없는 문제나 비공개 문제면 오류가 나는데, 제목을 만들 때는 조용히 null을 돌려주고 본문 쪽에서 "찾을 수 없음"을 처리합니다.
  try {
    const problem = await api().getProblem(slug);
    return { title: problem.title, summary: problem.summary };
  } catch {
    return null;
  }
}
