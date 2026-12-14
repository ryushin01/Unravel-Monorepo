// 학습 흐름 도우미입니다: 다음에 풀 문제를 하나 고르고, 태그별로 몇 문제를 풀었는지 셉니다.
// DB를 더 읽지 않고, 화면이 이미 가진 문제 목록과 "내 풀이 상태"(해결·도전 중)만으로 계산하는 순수 함수입니다.

// 문제별 내 풀이 상태입니다. 한 번도 제출하지 않은 문제는 목록에 없습니다.
export type ProblemStatus = "solved" | "tried";

// 계산에 필요한 문제 정보입니다. ProblemSummary도 이 모양을 만족합니다.
type ProblemLike = { slug: string; level: number; tags: string[] };

// 두 문제가 태그를 하나라도 함께 갖는지 봅니다.
const sharesTag = (a: ProblemLike, b: ProblemLike) => a.tags.some((tag) => b.tags.includes(tag));

// 다음에 풀 문제를 하나 고릅니다(없으면 null). problems는 쉬운 순서(난이도 → 제목)로 받는다고 봅니다.
// - 지금 보는 문제(current)가 있으면: 같은 난이도 이상에서 안 푼 문제를, 같은 난이도·같은 태그를 먼저 고릅니다.
//   그런 문제가 없으면(가장 어려운 단계를 다 풀었으면) 더 쉬운 단계의 안 푼 문제로 돌아갑니다.
// - 없으면(내 학습 화면): 도전했지만 아직 못 푼 문제를 먼저, 그다음 가장 쉬운 안 푼 문제를 고릅니다.
export function nextProblem<T extends ProblemLike>(
  problems: T[],
  statuses: Record<string, ProblemStatus>,
  current?: ProblemLike,
): T | null {
  // 이미 푼 문제와 지금 보는 문제는 빼고 남은 후보입니다.
  const open = problems.filter((p) => statuses[p.slug] !== "solved" && p.slug !== current?.slug);
  if (!current) return open.find((p) => statuses[p.slug] === "tried") ?? open[0] ?? null;
  // 점수가 낮을수록 먼저 권합니다: 난이도 차이를 두 배로 하고, 태그가 다르면 1을 더합니다.
  // 더 쉬운 문제는 맨 뒤(큰 점수)로 보내, 어려운 쪽으로 나아가게 합니다.
  const score = (p: T) =>
    (p.level < current.level ? 100 : (p.level - current.level) * 2) +
    (sharesTag(p, current) ? 0 : 1);
  // toSorted는 원래 배열을 바꾸지 않고, 점수가 같으면 원래 순서(쉬운 순)를 지킵니다.
  return open.toSorted((a, b) => score(a) - score(b))[0] ?? null;
}

// 태그 하나의 진행입니다.
export type TagProgress = { tag: string; solved: number; total: number };

// 태그별로 전체 문제 수와 푼 문제 수를 셉니다. 문제가 많은 태그부터, 같으면 가나다순으로 돌려줍니다.
export function tagProgress(
  problems: ProblemLike[],
  statuses: Record<string, ProblemStatus>,
): TagProgress[] {
  const tally = new Map<string, TagProgress>();
  for (const problem of problems) {
    const solved = statuses[problem.slug] === "solved";
    for (const tag of problem.tags) {
      // 처음 본 태그면 0부터 시작합니다.
      const row = tally.get(tag) ?? { tag, solved: 0, total: 0 };
      row.total += 1;
      if (solved) row.solved += 1;
      tally.set(tag, row);
    }
  }
  return [...tally.values()].sort((a, b) => b.total - a.total || a.tag.localeCompare(b.tag, "ko"));
}
