import { doc, h, ol, p, t, ul } from "@unravel/domain";
import { c, type SeedProblem, starter, step } from "./shared";

/** 공개하지 않은(작성 중) 문제의 예. 백오피스에서 공개 전환을 보여 준다. */
export const draftProblem: SeedProblem = {
  publishedAt: "2026-11-13T00:00:00.000Z",
  timeLimitMs: 2000,
  memoryLimitMb: 256,
  editorial: null,
  slug: "spiral-embroidery",
  title: "나선 자수 (작성 중)",
  level: 3,
  tags: ["구현", "행렬"],
  summary: "행렬을 바깥에서 안쪽으로 나선 모양으로 읽습니다.",
  statement: doc(
    p(
      "자수 틀의 칸마다 숫자가 적혀 있습니다. 왼쪽 위에서 시작해 시계 방향 나선으로 안쪽까지 읽은 순서를 돌려주세요.",
    ),
    h(3, "입력"),
    ul([t("matrix", "code"), ": 정수 2차원 배열 (행·열 1 이상 100 이하)"]),
    h(3, "출력"),
    p("나선 순서로 읽은 정수 배열"),
  ),
  starterCode: starter("matrix", "[]"),
  examples: [
    c(
      [
        [
          [1, 2],
          [4, 3],
        ],
      ],
      [1, 2, 3, 4],
    ),
  ],
  hiddenTests: [
    c([[[1]]], [1]),
    c(
      [
        [
          [1, 2, 3],
          [8, 9, 4],
          [7, 6, 5],
        ],
      ],
      [1, 2, 3, 4, 5, 6, 7, 8, 9],
    ),
  ],
  steps: [
    step(
      "문제 다시 읽기",
      p(
        "위쪽 줄 → 오른쪽 열 → 아래쪽 줄(거꾸로) → 왼쪽 열(거꾸로) 순서를 한 바퀴로 보고, 경계를 한 칸씩 안으로 줄입니다.",
      ),
    ),
    step(
      "해설 작성 중",
      ol(
        ["경계 네 개(top, bottom, left, right)를 둡니다."],
        ["한 바퀴 돌 때마다 경계를 줄입니다."],
      ),
    ),
  ],
  referenceSolution:
    "function solution(matrix) {\n  const out = [];\n  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;\n  while (top <= bottom && left <= right) {\n    for (let c = left; c <= right; c++) out.push(matrix[top][c]);\n    top++;\n    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);\n    right--;\n    if (top <= bottom) { for (let c = right; c >= left; c--) out.push(matrix[bottom][c]); bottom--; }\n    if (left <= right) { for (let r = bottom; r >= top; r--) out.push(matrix[r][left]); left++; }\n  }\n  return out;\n}\n",
};
