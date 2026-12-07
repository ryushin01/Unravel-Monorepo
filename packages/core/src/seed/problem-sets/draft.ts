// 공개하지 않은(작성 중) 문제의 예입니다. 백오피스에서 "작성 중 → 공개" 전환을 보여 주는 데 씁니다.
// 작성 중이라 해설이 두 단계뿐이고 모범 답안 해설(editorial)이 아직 없습니다. 그래서 buildProblems()를 쓰지 않고
// 완성된 모양(SeedProblem)을 직접 적었습니다.
import { markdown } from "@unravel/domain";
import { c, type SeedProblem } from "./shared";

export const draftProblem: SeedProblem = {
  slug: "zigzag-reading",
  title: "지그재그로 읽기 (작성 중)",
  level: 3,
  // 공개 문제 100개(2026-11-01 ~ 11-25)와 겹치지 않는 고정 시각입니다.
  publishedAt: "2026-11-28T00:00:00.000Z",
  timeLimitMs: 2000,
  memoryLimitMb: 256,
  tags: ["구현", "2차원 배열"],
  summary: "격자를 한 줄은 왼쪽에서, 다음 줄은 오른쪽에서 읽습니다.",
  statement: markdown(
    [
      "베틀의 북은 한 줄을 왼쪽에서 오른쪽으로 지나가면 다음 줄은 오른쪽에서 왼쪽으로 돌아옵니다.",
      "격자의 숫자를 북이 지나가는 순서대로 읽은 배열을 돌려주세요. 첫 줄은 왼쪽에서 오른쪽으로 읽습니다.",
      "### 입력",
      "- `cloth`: 정수 2차원 배열 (행·열 1 이상 100 이하)",
      "### 출력",
      "북이 지나가는 순서로 읽은 정수 배열",
    ].join("\n\n"),
  ),
  starterCode: "function solution(cloth) {\n  // 여기에 풀이를 작성하세요.\n  return [];\n}\n",
  examples: [
    c(
      [
        [
          [1, 2],
          [3, 4],
        ],
      ],
      [1, 2, 4, 3],
    ),
  ],
  hiddenTests: [
    c([[[7]]], [7]),
    c(
      [
        [
          [1, 2, 3],
          [4, 5, 6],
          [7, 8, 9],
        ],
      ],
      [1, 2, 3, 6, 5, 4, 7, 8, 9],
    ),
  ],
  steps: [
    {
      title: "문제 다시 읽기",
      body: markdown(
        "짝수 번째 줄(0, 2, 4, …)은 그대로, 홀수 번째 줄(1, 3, 5, …)은 뒤집어 읽습니다. 줄 번호를 2로 나눈 나머지로 방향을 정합니다.",
      ),
    },
    {
      title: "해설 작성 중",
      body: markdown(
        ["1. 결과 배열을 하나 만듭니다.", "2. 줄마다 방향에 맞춰 값을 뒤에 붙입니다."].join("\n"),
      ),
    },
  ],
  referenceSolution:
    "function solution(cloth) {\n  const out = [];\n  cloth.forEach((row, r) => {\n    out.push(...(r % 2 === 0 ? row : [...row].reverse()));\n  });\n  return out;\n}\n",
  editorial: null,
};
