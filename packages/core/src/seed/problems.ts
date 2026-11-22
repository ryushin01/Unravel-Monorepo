import {
  codeBlock,
  doc,
  h,
  type Level,
  ol,
  p,
  type RichDoc,
  type Step,
  type TestCase,
  t,
  ul,
} from "@unravel/domain";

// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, src/seed/problems.test.ts가 참고 풀이로 모두 다시 확인한다.

export type SeedProblem = {
  slug: string;
  title: string;
  level: Level;
  tags: string[];
  summary: string;
  statement: RichDoc;
  starterCode: string;
  examples: TestCase[];
  hiddenTests: TestCase[];
  steps: Step[];
  referenceSolution: string;
};

const c = (args: TestCase["args"], expected: TestCase["expected"]): TestCase => ({
  args,
  expected,
});
const step = (title: string, ...content: Parameters<typeof doc>): Step => ({
  title,
  body: doc(...content),
});
const starter = (params: string, value: string) =>
  `function solution(${params}) {\n  // 여기에 풀이를 작성하세요.\n  return ${value};\n}\n`;

export const seedProblems: SeedProblem[] = [
  {
    slug: "long-threads",
    title: "긴 실만 모으기",
    level: 1,
    tags: ["배열", "구현"],
    summary: "길이가 k 이상인 실만 골라 길이를 모두 더합니다.",
    statement: doc(
      p(
        "공방 선반에 길이가 제각각인 실이 놓여 있습니다. 작품에는 길이가 ",
        t("k 이상", "bold"),
        "인 실만 쓸 수 있습니다.",
      ),
      p("쓸 수 있는 실의 길이를 모두 더한 값을 돌려주는 solution 함수를 완성하세요."),
      h(3, "입력"),
      ul(
        [
          t("lengths", "code"),
          ": 실 길이 배열 (0개 이상 1,000개 이하, 각 값은 1 이상 10,000 이하)",
        ],
        [t("k", "code"), ": 기준 길이 (1 이상 10,000 이하)"],
      ),
      h(3, "출력"),
      p("길이가 k 이상인 실 길이의 합. 쓸 수 있는 실이 없으면 0입니다."),
    ),
    starterCode: starter("lengths, k", "0"),
    examples: [c([[3, 8, 5, 10], 5], 23), c([[1, 2], 3], 0)],
    hiddenTests: [
      c([[5], 5], 5),
      c([[], 1], 0),
      c([[100, 99, 1, 50], 50], 249),
      c([[7, 7, 7], 8], 0),
      c([[1, 1, 1, 1, 1], 1], 5),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "조건은 하나입니다. ",
          t("길이 ≥ k", "bold"),
          "인 실만 더합니다. '초과'가 아니라 '이상'이므로 k와 같은 길이도 들어갑니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[3, 8, 5, 10], k = 5라면 3만 빠지고 8 + 5 + 10 = 23이 됩니다. 5는 k와 같아서 포함됩니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "배열을 처음부터 끝까지 한 번 보면서, 조건에 맞는 값만 합계에 더하면 됩니다. 정렬이나 별도 저장 공간이 필요 없습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(lengths, k) {\n  let sum = 0;\n  for (const length of lengths) {\n    if (length >= k) sum += length;\n  }\n  return sum;\n}",
        ),
        p("배열을 한 번 훑으므로 시간은 O(n), 추가 공간은 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["빈 배열이면 반복문이 돌지 않고 0을 돌려줍니다."],
          ["k와 길이가 같은 실을 빼먹지 않았는지 확인합니다."],
        ),
      ),
    ],
    referenceSolution:
      "function solution(lengths, k) {\n  return lengths.filter((length) => length >= k).reduce((sum, length) => sum + length, 0);\n}\n",
  },
  {
    slug: "count-knots",
    title: "매듭 세기",
    level: 1,
    tags: ["문자열"],
    summary: "실을 나타낸 문자열에서 이어진 매듭 덩어리가 몇 개인지 셉니다.",
    statement: doc(
      p(
        "실 한 가닥을 문자열로 적었습니다. ",
        t("-", "code"),
        "는 매끈한 실, ",
        t("o", "code"),
        "는 엉킨 부분입니다.",
      ),
      p("붙어 있는 ", t("o", "code"), "들은 매듭 하나로 봅니다. 매듭이 모두 몇 개인지 돌려주세요."),
      h(3, "입력"),
      ul([t("rope", "code"), ": '-'와 'o'로만 이루어진 문자열 (길이 0 이상 100,000 이하)"]),
      h(3, "출력"),
      p("매듭(연속된 'o' 덩어리)의 개수"),
    ),
    starterCode: starter("rope", "0"),
    examples: [c(["--oo-o---ooo"], 3), c(["-----"], 0)],
    hiddenTests: [
      c(["o"], 1),
      c(["oooo"], 1),
      c(["o-o-o-o"], 4),
      c([""], 0),
      c(["-o--oo--ooo--"], 3),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "세는 것은 'o'의 개수가 아니라 ",
          t("'o' 덩어리의 개수", "bold"),
          "입니다. 'ooo'는 매듭 하나입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "--oo-o---ooo를 왼쪽부터 읽으면 'oo', 'o', 'ooo' 세 덩어리가 나옵니다. 덩어리는 '-' 다음에 'o'가 처음 나올 때 시작합니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "덩어리의 '시작'만 세면 됩니다. 현재 글자가 'o'이고, 바로 앞 글자가 없거나 '-'이면 새 매듭이 시작된 것입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(rope) {\n  let count = 0;\n  for (let i = 0; i < rope.length; i++) {\n    if (rope[i] === 'o' && (i === 0 || rope[i - 1] !== 'o')) count++;\n  }\n  return count;\n}",
        ),
        p("문자열을 한 번 훑으므로 O(n)입니다."),
      ),
    ],
    referenceSolution:
      "function solution(rope) {\n  return rope.split('-').filter((part) => part.length > 0).length;\n}\n",
  },
  {
    slug: "spool-ranking",
    title: "실패 순위표",
    level: 1,
    tags: ["해시", "정렬"],
    summary: "가장 많이 쓴 실 색부터 순서대로 늘어놓습니다.",
    statement: doc(
      p(
        "한 달 동안 쓴 실패의 색 이름이 차례로 적혀 있습니다. 많이 쓴 색부터 순위표를 만들려고 합니다.",
      ),
      p(
        "색 이름을 중복 없이, ",
        t("쓴 횟수가 많은 순", "bold"),
        "으로 담은 배열을 돌려주세요. 횟수가 같으면 이름의 사전 순(문자 코드 순)으로 앞선 색이 먼저입니다.",
      ),
      h(3, "입력"),
      ul([t("colors", "code"), ": 영어 소문자 색 이름 배열 (0개 이상 10,000개 이하)"]),
      h(3, "출력"),
      p("정렬한 색 이름 배열"),
    ),
    starterCode: starter("colors", "[]"),
    examples: [
      c([["red", "blue", "red", "green", "blue", "red"]], ["red", "blue", "green"]),
      c([["navy"]], ["navy"]),
    ],
    hiddenTests: [
      c([[]], []),
      c([["b", "a", "b", "a"]], ["a", "b"]),
      c([["teal", "amber", "amber", "teal", "coral"]], ["amber", "teal", "coral"]),
      c([["x", "y", "z"]], ["x", "y", "z"]),
      c([["ivory", "ivory", "ash", "ash", "ash", "bone"]], ["ash", "ivory", "bone"]),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("정렬 기준이 두 개입니다. 첫째는 횟수 내림차순, 둘째는 이름 오름차순입니다."),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "red 3번, blue 2번, green 1번이므로 [red, blue, green]입니다. b와 a가 2번씩이면 이름 순으로 [a, b]입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p("먼저 Map으로 색마다 횟수를 셉니다. 그다음 색 목록을 두 기준으로 정렬합니다."),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(colors) {\n  const counts = new Map();\n  for (const color of colors) counts.set(color, (counts.get(color) ?? 0) + 1);\n  return [...counts.keys()].sort((a, b) =>\n    counts.get(b) - counts.get(a) || (a < b ? -1 : a > b ? 1 : 0)\n  );\n}",
        ),
        p("세기는 O(n), 서로 다른 색이 m개라면 정렬은 O(m log m)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        p(
          "localeCompare는 환경에 따라 결과가 달라질 수 있으니, 문제에서 정한 '문자 코드 순'은 < 비교로 맞춥니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(colors) {\n  const counts = {};\n  for (const color of colors) counts[color] = (counts[color] || 0) + 1;\n  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1));\n}\n",
  },
  {
    slug: "balanced-stitches",
    title: "바느질 짝 맞추기",
    level: 2,
    tags: ["스택", "문자열"],
    summary: "세 종류의 괄호 바늘땀이 올바르게 짝지어졌는지 확인합니다.",
    statement: doc(
      p(
        "바느질 도안에서 바늘이 들어가는 곳과 나오는 곳을 괄호로 적었습니다. ",
        t("()", "code"),
        ", ",
        t("[]", "code"),
        ", ",
        t("{}", "code"),
        " 세 종류가 있습니다.",
      ),
      p(
        "모든 바늘땀이 같은 종류끼리, 안쪽부터 차례로 닫히면 올바른 도안입니다. 올바르면 true, 아니면 false를 돌려주세요.",
      ),
      h(3, "입력"),
      ul([
        t("pattern", "code"),
        ": 여섯 가지 괄호 문자로만 이루어진 문자열 (길이 0 이상 100,000 이하)",
      ]),
      h(3, "출력"),
      p("올바른 도안이면 true, 아니면 false. 빈 문자열은 올바릅니다."),
    ),
    starterCode: starter("pattern", "false"),
    examples: [c(["([]{})"], true), c(["([)]"], false)],
    hiddenTests: [
      c([""], true),
      c(["("], false),
      c(["}"], false),
      c(["{[()()]}[]"], true),
      c(["(((("], false),
      c(["()]"], false),
      c(["[{}](()){}"], true),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "짝이 맞는다는 것은 두 가지입니다. 닫는 괄호가 ",
          t("가장 최근에 열린", "bold"),
          " 괄호와 종류가 같아야 하고, 끝났을 때 열린 괄호가 남지 않아야 합니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "([)]에서 ')'가 나올 때 가장 최근에 열린 것은 '['입니다. 종류가 다르므로 바로 false입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "'가장 최근에 열린 것'을 꺼내는 구조는 스택입니다. 여는 괄호는 쌓고, 닫는 괄호가 나오면 맨 위를 꺼내 비교합니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(pattern) {\n  const pairs = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const ch of pattern) {\n    if (ch in pairs) {\n      if (stack.pop() !== pairs[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}",
        ),
        p("글자마다 한 번씩 넣고 빼므로 시간 O(n), 스택 공간 O(n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "닫는 괄호로 시작하면 스택이 비어 있어 pop()이 undefined입니다. 비교가 실패해 false가 되는지 확인합니다.",
          ],
          ["반복이 끝난 뒤 스택이 비었는지 꼭 확인합니다."],
        ),
      ),
    ],
    referenceSolution:
      "function solution(pattern) {\n  const open = '([{';\n  const close = ')]}';\n  const stack = [];\n  for (const ch of pattern) {\n    const i = close.indexOf(ch);\n    if (i === -1) stack.push(ch);\n    else if (stack.pop() !== open[i]) return false;\n  }\n  return stack.length === 0;\n}\n",
  },
  {
    slug: "unbroken-thread",
    title: "끊기지 않은 실",
    level: 2,
    tags: ["투 포인터", "해시", "문자열"],
    summary: "같은 글자가 두 번 나오지 않는 가장 긴 구간의 길이를 구합니다.",
    statement: doc(
      p(
        "실에 글자 구슬이 꿰어 있습니다. 실을 한 구간 잘라 목걸이를 만들 때, ",
        t("같은 글자 구슬이 두 번 들어가지 않아야", "bold"),
        " 합니다.",
      ),
      p("만들 수 있는 가장 긴 목걸이의 구슬 수를 돌려주세요. 잘라 낸 구간은 이어져 있어야 합니다."),
      h(3, "입력"),
      ul([t("beads", "code"), ": 영어 소문자 문자열 (길이 0 이상 100,000 이하)"]),
      h(3, "출력"),
      p("같은 글자가 없는 가장 긴 연속 구간의 길이"),
    ),
    starterCode: starter("beads", "0"),
    examples: [c(["needle"], 3), c(["aaaa"], 1)],
    hiddenTests: [
      c([""], 0),
      c(["abba"], 2),
      c(["spindle"], 7),
      c(["unravelunravel"], 7),
      c(["xyzzyx"], 3),
      c(["abcbde"], 4),
      c(["loom"], 2),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("구간은 이어져 있어야 하고(부분 수열이 아님), 구간 안의 글자는 모두 달라야 합니다."),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "needle에서 'ne' 다음 'e'가 겹칩니다. 겹친 'e' 뒤부터 다시 보면 'edl'(3)이고, 다음 'e'에서 또 겹쳐 'dle'(3)이 됩니다. 답은 3입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "모든 구간을 다 보면 O(n²)입니다. 대신 구간의 왼쪽 끝 left와 오른쪽 끝 right를 두고, right를 늘리다가 겹치는 글자가 생기면 left를 그 글자가 마지막으로 나온 자리 바로 뒤로 옮깁니다(슬라이딩 윈도).",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(beads) {\n  const last = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < beads.length; right++) {\n    const ch = beads[right];\n    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;\n    last.set(ch, right);\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}",
        ),
        p("left와 right가 모두 앞으로만 움직이므로 O(n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        p(
          "abba처럼 이미 구간 밖으로 밀려난 글자를 다시 만나면 left를 뒤로 되돌리면 안 됩니다. last.get(ch) >= left 조건이 이를 막습니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(beads) {\n  let best = 0;\n  let start = 0;\n  const seen = {};\n  for (let i = 0; i < beads.length; i++) {\n    if (seen[beads[i]] !== undefined && seen[beads[i]] >= start) start = seen[beads[i]] + 1;\n    seen[beads[i]] = i;\n    if (i - start + 1 > best) best = i - start + 1;\n  }\n  return best;\n}\n",
  },
  {
    slug: "loom-window",
    title: "베틀 창",
    level: 2,
    tags: ["슬라이딩 윈도", "배열"],
    summary: "연속한 k칸의 합 가운데 가장 큰 값을 찾습니다.",
    statement: doc(
      p(
        "베틀 위 칸마다 실의 장력이 숫자로 적혀 있습니다(음수도 있습니다). 폭 k인 창을 한 칸씩 옮기며 창 안 장력의 합을 봅니다.",
      ),
      p("가장 큰 합을 돌려주세요."),
      h(3, "입력"),
      ul(
        [
          t("tension", "code"),
          ": 정수 배열 (길이 1 이상 100,000 이하, 각 값은 -10,000 이상 10,000 이하)",
        ],
        [t("k", "code"), ": 창의 폭 (1 이상 배열 길이 이하)"],
      ),
      h(3, "출력"),
      p("연속한 k개 값의 합 가운데 최댓값"),
    ),
    starterCode: starter("tension, k", "0"),
    examples: [c([[4, 2, 1, 7, 3, 1], 3], 11), c([[-1, -2, -3], 2], -3)],
    hiddenTests: [
      c([[4], 1], 4),
      c([[1, 2, 3, 4, 5], 5], 15),
      c([[5, -10, 6, 7, -1], 2], 13),
      c([[0, 0, 0], 1], 0),
      c([[3, -1, 4, -1, 5, -9, 2, 6], 4], 7),
      c([[-5, -1, -8], 1], -1),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("값이 모두 음수일 수도 있습니다. 그래서 최댓값의 시작값을 0으로 두면 틀립니다."),
      ),
      step(
        "작은 예로 따라가기",
        p("[4, 2, 1, 7, 3, 1], k = 3의 창 합은 7, 10, 11, 11입니다. 답은 11입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "창을 옮길 때마다 k개를 다시 더하면 O(nk)입니다. 대신 이전 합에서 빠지는 값 하나를 빼고 들어오는 값 하나를 더하면 한 번에 O(1)로 다음 합을 얻습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(tension, k) {\n  let sum = 0;\n  for (let i = 0; i < k; i++) sum += tension[i];\n  let best = sum;\n  for (let i = k; i < tension.length; i++) {\n    sum += tension[i] - tension[i - k];\n    best = Math.max(best, sum);\n  }\n  return best;\n}",
        ),
        p("시간 O(n), 공간 O(1)입니다."),
      ),
    ],
    referenceSolution:
      "function solution(tension, k) {\n  let best = -Infinity;\n  for (let i = 0; i + k <= tension.length; i++) {\n    let sum = 0;\n    for (let j = i; j < i + k; j++) sum += tension[j];\n    best = Math.max(best, sum);\n  }\n  return best;\n}\n",
  },
  {
    slug: "tangled-pairs",
    title: "엉킨 두 끝",
    level: 2,
    tags: ["해시", "배열"],
    summary: "합이 목표값이 되는 두 실 끝의 쌍이 몇 개인지 셉니다.",
    statement: doc(
      p(
        "실 끝마다 숫자 꼬리표가 달려 있습니다. 서로 다른 두 끝의 꼬리표 합이 ",
        t("target", "code"),
        "이면 두 끝이 엉킨 것으로 봅니다.",
      ),
      p("엉킨 쌍 (i, j), i < j의 개수를 돌려주세요."),
      h(3, "입력"),
      ul(
        [
          t("tags", "code"),
          ": 정수 배열 (길이 0 이상 100,000 이하, 각 값은 -1,000,000 이상 1,000,000 이하)",
        ],
        [t("target", "code"), ": 정수"],
      ),
      h(3, "출력"),
      p("합이 target인 위치 쌍의 개수"),
    ),
    starterCode: starter("tags, target", "0"),
    examples: [c([[1, 5, 3, 3, 7], 8], 3), c([[2, 2, 2], 4], 3)],
    hiddenTests: [
      c([[], 5], 0),
      c([[4], 8], 0),
      c([[1, 2, 3], 10], 0),
      c([[0, 0, 0, 0], 0], 6),
      c([[-1, 6, 7, -2, 9], 5], 2),
      c([[5, 5, 5, 5, 5], 10], 10),
      c([[1, 9, 1, 9], 10], 4),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "값이 같은 쌍이 아니라 ",
          t("위치 쌍", "bold"),
          "을 셉니다. [2, 2, 2]에서 합이 4인 위치 쌍은 (0,1), (0,2), (1,2) 세 개입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p("[1, 5, 3, 3, 7], 8에서 1+7, 5+3(두 번째 자리), 5+3(세 번째 자리)이 있어 3입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "모든 쌍을 보면 O(n²)이라 10만 개에서는 느립니다. 왼쪽부터 보면서 지금까지 나온 값의 개수를 Map에 적어 두면, 현재 값 x와 짝이 되는 target - x가 앞에 몇 번 나왔는지 바로 알 수 있습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(tags, target) {\n  const seen = new Map();\n  let count = 0;\n  for (const x of tags) {\n    count += seen.get(target - x) ?? 0;\n    seen.set(x, (seen.get(x) ?? 0) + 1);\n  }\n  return count;\n}",
        ),
        p(
          "시간 O(n), 공간 O(n)입니다. 짝을 먼저 센 뒤 자기 자신을 넣어야 같은 위치끼리 짝이 되지 않습니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(tags, target) {\n  let count = 0;\n  for (let i = 0; i < tags.length; i++) {\n    for (let j = i + 1; j < tags.length; j++) if (tags[i] + tags[j] === target) count++;\n  }\n  return count;\n}\n",
  },
  {
    slug: "knot-stairs",
    title: "매듭 계단",
    level: 2,
    tags: ["동적 계획법"],
    summary: "한 번에 1·2·3칸씩 오를 때 n칸 계단을 오르는 방법의 수를 셉니다.",
    statement: doc(
      p("밧줄 사다리에 매듭이 n개 있습니다. 한 번에 매듭 1개, 2개, 3개를 건너 오를 수 있습니다."),
      p(
        "바닥에서 n번째 매듭까지 오르는 방법의 수를 ",
        t("1,000,000,007로 나눈 나머지", "bold"),
        "로 돌려주세요. 오르는 순서가 다르면 다른 방법입니다.",
      ),
      h(3, "입력"),
      ul([t("n", "code"), ": 매듭 수 (1 이상 100,000 이하)"]),
      h(3, "출력"),
      p("방법의 수를 1,000,000,007로 나눈 나머지"),
    ),
    starterCode: starter("n", "0"),
    examples: [c([4], 7), c([1], 1)],
    hiddenTests: [
      c([2], 2),
      c([3], 4),
      c([10], 274),
      c([30], 53798080),
      c([50], 230552708),
      c([1000], 509672692),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "마지막 한 번의 이동은 1칸, 2칸, 3칸 가운데 하나입니다. 그러면 n칸에 오는 방법은 n-1, n-2, n-3칸에 오는 방법을 더한 것입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p("f(1)=1, f(2)=2(1+1, 2), f(3)=4(1+1+1, 1+2, 2+1, 3)입니다. f(4)=f(3)+f(2)+f(1)=7입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "같은 값을 여러 번 계산하지 않도록 작은 n부터 차례로 채웁니다(동적 계획법). 바로 앞 세 값만 있으면 되므로 배열 대신 변수 세 개로 충분합니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(n) {\n  const MOD = 1_000_000_007;\n  let a = 1, b = 1, c = 2; // f(0), f(1), f(2)\n  if (n < 2) return 1;\n  for (let i = 3; i <= n; i++) {\n    const next = (a + b + c) % MOD;\n    a = b; b = c; c = next;\n  }\n  return c;\n}",
        ),
        p("시간 O(n), 공간 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        p(
          "값이 매우 빨리 커져 Number로 정확히 표현할 수 있는 범위를 넘습니다. 더할 때마다 나머지를 구해야 합니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(n) {\n  const MOD = 1000000007;\n  const f = [1, 1, 2];\n  for (let i = 3; i <= n; i++) f[i] = (f[i - 1] + f[i - 2] + f[i - 3]) % MOD;\n  return f[n];\n}\n",
  },
  {
    slug: "untie-order",
    title: "푸는 순서",
    level: 3,
    tags: ["그래프", "위상 정렬"],
    summary: "먼저 풀어야 하는 매듭 규칙을 지키는 풀이 순서를 찾습니다.",
    statement: doc(
      p(
        "매듭 1번부터 n번까지가 서로 얽혀 있습니다. 규칙 [a, b]는 ",
        t("a를 b보다 먼저 풀어야 한다", "bold"),
        "는 뜻입니다.",
      ),
      p(
        "모든 규칙을 지키는 순서 가운데, 매 순간 풀 수 있는 매듭 중 번호가 가장 작은 것부터 푸는 순서를 돌려주세요. 규칙끼리 서로 맞물려 풀 수 없으면 빈 배열을 돌려줍니다.",
      ),
      h(3, "입력"),
      ul(
        [t("n", "code"), ": 매듭 수 (1 이상 10,000 이하)"],
        [t("rules", "code"), ": [a, b] 쌍의 배열 (0개 이상 50,000개 이하)"],
      ),
      h(3, "출력"),
      p("매듭 번호 배열, 또는 빈 배열"),
    ),
    starterCode: starter("n, rules", "[]"),
    examples: [
      c(
        [
          4,
          [
            [1, 2],
            [1, 3],
            [3, 2],
            [2, 4],
          ],
        ],
        [1, 3, 2, 4],
      ),
      c(
        [
          2,
          [
            [1, 2],
            [2, 1],
          ],
        ],
        [],
      ),
    ],
    hiddenTests: [
      c([1, []], [1]),
      c([3, []], [1, 2, 3]),
      c([3, [[3, 1]]], [2, 3, 1]),
      c(
        [
          5,
          [
            [5, 4],
            [4, 3],
            [3, 2],
            [2, 1],
          ],
        ],
        [5, 4, 3, 2, 1],
      ),
      c(
        [
          4,
          [
            [2, 1],
            [4, 3],
          ],
        ],
        [2, 1, 4, 3],
      ),
      c(
        [
          3,
          [
            [1, 2],
            [2, 3],
            [3, 1],
          ],
        ],
        [],
      ),
      c(
        [
          6,
          [
            [1, 4],
            [2, 4],
            [3, 5],
            [4, 6],
            [5, 6],
          ],
        ],
        [1, 2, 3, 4, 5, 6],
      ),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "지금 풀 수 있는 매듭은 '먼저 풀어야 할 매듭이 모두 풀린' 매듭입니다. 그런 매듭이 여럿이면 번호가 작은 것부터 고릅니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "4개, 규칙 1→2, 1→3, 3→2, 2→4. 처음엔 1만 풀 수 있습니다. 1을 풀면 3이 풀리고(2는 아직 3을 기다림), 3을 풀면 2, 2를 풀면 4. 답은 [1, 3, 2, 4]입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "매듭마다 '아직 남은 선행 매듭 수(진입 차수)'를 셉니다. 진입 차수가 0인 매듭을 후보에 넣고, 가장 작은 번호를 꺼내 풀면서 그 매듭을 기다리던 매듭의 차수를 1씩 줄입니다(위상 정렬). 가장 작은 번호를 빨리 꺼내려면 최소 힙을 씁니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(n, rules) {\n  const next = Array.from({ length: n + 1 }, () => []);\n  const indegree = new Array(n + 1).fill(0);\n  for (const [a, b] of rules) { next[a].push(b); indegree[b]++; }\n  const heap = new MinHeap(); // push, pop, size를 가진 최소 힙\n  for (let v = 1; v <= n; v++) if (indegree[v] === 0) heap.push(v);\n  const order = [];\n  while (heap.size) {\n    const v = heap.pop();\n    order.push(v);\n    for (const w of next[v]) if (--indegree[w] === 0) heap.push(w);\n  }\n  return order.length === n ? order : [];\n}",
        ),
        p(
          "규칙 수를 m이라 하면 O((n + m) log n)입니다. 순서에 들어간 매듭이 n개보다 적으면 서로 기다리는 고리가 있다는 뜻입니다.",
        ),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["규칙이 없는 매듭도 순서에 들어가야 합니다."],
          [
            "배열을 매번 정렬해 가장 작은 값을 찾으면 느려질 수 있습니다. n이 작을 때만 괜찮습니다.",
          ],
        ),
      ),
    ],
    referenceSolution:
      "function solution(n, rules) {\n  const next = Array.from({ length: n + 1 }, () => []);\n  const indegree = new Array(n + 1).fill(0);\n  for (const [a, b] of rules) { next[a].push(b); indegree[b]++; }\n  const ready = [];\n  for (let v = 1; v <= n; v++) if (indegree[v] === 0) ready.push(v);\n  const order = [];\n  while (ready.length) {\n    ready.sort((a, b) => a - b);\n    const v = ready.shift();\n    order.push(v);\n    for (const w of next[v]) if (--indegree[w] === 0) ready.push(w);\n  }\n  return order.length === n ? order : [];\n}\n",
  },
  {
    slug: "shortest-thread-path",
    title: "가장 짧은 실길",
    level: 3,
    tags: ["그래프", "너비 우선 탐색"],
    summary: "격자에서 왼쪽 위부터 오른쪽 아래까지 가장 적게 움직이는 횟수를 구합니다.",
    statement: doc(
      p(
        "자수 틀이 격자로 나뉘어 있습니다. ",
        t(".", "code"),
        "은 실이 지나갈 수 있는 칸, ",
        t("#", "code"),
        "은 막힌 칸입니다.",
      ),
      p(
        "왼쪽 위 칸에서 오른쪽 아래 칸까지 상하좌우로 한 칸씩 움직여 갈 때, 가장 적은 이동 횟수를 돌려주세요. 갈 수 없으면 -1입니다.",
      ),
      h(3, "입력"),
      ul([t("grid", "code"), ": 같은 길이의 문자열 배열 (행·열 모두 1 이상 500 이하)"]),
      h(3, "출력"),
      p("최소 이동 횟수, 또는 -1. 시작 칸이나 도착 칸이 막혀 있으면 -1입니다."),
    ),
    starterCode: starter("grid", "-1"),
    examples: [c([[".#..", "...#", "#.#.", "...."]], 6), c([[".#", "#."]], -1)],
    hiddenTests: [
      c([["."]], 0),
      c([["#"]], -1),
      c([["..", ".."]], 2),
      c([["...", "##.", "..."]], 4),
      c([[".....", "####.", ".....", ".####", "....."]], 16),
      c([[".#.", ".#.", ".#."]], -1),
      c([["..#", "#..", "#.."]], 4),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "모든 이동의 비용이 1로 같습니다. 이런 격자에서 최소 이동 횟수는 너비 우선 탐색(BFS)으로 구합니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "시작에서 한 번에 갈 수 있는 칸, 두 번에 갈 수 있는 칸… 처럼 거리를 한 겹씩 넓혀 갑니다. 도착 칸이 처음 닿는 겹의 번호가 답입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "큐에 (행, 열)을 넣고, 꺼낼 때마다 네 방향의 이웃 중 처음 보는 열린 칸에 '현재 거리 + 1'을 적고 큐에 넣습니다. 깊이 우선 탐색은 처음 찾은 길이 가장 짧다는 보장이 없습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(grid) {\n  const R = grid.length, C = grid[0].length;\n  if (grid[0][0] === '#' || grid[R - 1][C - 1] === '#') return -1;\n  const dist = Array.from({ length: R }, () => new Array(C).fill(-1));\n  const queue = [[0, 0]];\n  dist[0][0] = 0;\n  for (let head = 0; head < queue.length; head++) {\n    const [r, c] = queue[head];\n    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {\n      const nr = r + dr, nc = c + dc;\n      if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;\n      if (grid[nr][nc] === '#' || dist[nr][nc] !== -1) continue;\n      dist[nr][nc] = dist[r][c] + 1;\n      queue.push([nr, nc]);\n    }\n  }\n  return dist[R - 1][C - 1];\n}",
        ),
        p(
          "칸마다 한 번씩만 큐에 들어가므로 O(R × C)입니다. queue.shift()는 배열 앞을 지울 때마다 O(n)이 들 수 있어 head 위치로 읽습니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(grid) {\n  const R = grid.length, C = grid[0].length;\n  if (grid[0][0] === '#' || grid[R - 1][C - 1] === '#') return -1;\n  const seen = new Set(['0,0']);\n  let frontier = [[0, 0]];\n  for (let d = 0; frontier.length; d++) {\n    const nextFrontier = [];\n    for (const [r, c] of frontier) {\n      if (r === R - 1 && c === C - 1) return d;\n      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {\n        if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === '#' || seen.has(nr + ',' + nc)) continue;\n        seen.add(nr + ',' + nc);\n        nextFrontier.push([nr, nc]);\n      }\n    }\n    frontier = nextFrontier;\n  }\n  return -1;\n}\n",
  },
  {
    slug: "merge-spools",
    title: "실패 합치기",
    level: 3,
    tags: ["힙", "그리디"],
    summary: "실패를 하나로 합치는 데 드는 비용의 최솟값을 구합니다.",
    statement: doc(
      p(
        "실패(실을 감은 막대) 여러 개를 하나로 합치려 합니다. 한 번에 두 실패를 합치고, 그 비용은 두 실패에 감긴 실 길이의 합입니다. 합친 실패는 다시 다른 실패와 합칠 수 있습니다.",
      ),
      p("모두 하나로 합칠 때 드는 비용 합계의 최솟값을 돌려주세요."),
      h(3, "입력"),
      ul([
        t("spools", "code"),
        ": 실 길이 배열 (길이 0 이상 100,000 이하, 각 값은 1 이상 1,000 이하)",
      ]),
      h(3, "출력"),
      p("최소 비용 합계. 실패가 1개 이하이면 0입니다."),
    ),
    starterCode: starter("spools", "0"),
    examples: [c([[4, 3, 2, 6]], 29), c([[10]], 0)],
    hiddenTests: [
      c([[]], 0),
      c([[1, 1]], 2),
      c([[1, 2, 3, 4, 5]], 33),
      c([[5, 5, 5, 5]], 40),
      c([[100, 1, 1]], 104),
      c([[8, 4, 6, 12]], 58),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "한 번 합친 실은 이후 합칠 때마다 비용에 다시 더해집니다. 그러니 긴 실일수록 늦게 합쳐야 덜 여러 번 더해집니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[4, 3, 2, 6]에서 가장 짧은 2와 3을 합치면(5), [4, 5, 6]. 다시 4와 5(9), [6, 9]. 마지막 15. 합계 5 + 9 + 15 = 29입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "매번 가장 짧은 두 실패를 합치는 것이 최선입니다(허프만 부호와 같은 원리). 가장 작은 두 값을 빠르게 꺼내고 합친 값을 다시 넣으려면 최소 힙을 씁니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(spools) {\n  const heap = new MinHeap(spools); // 직접 구현한 최소 힙\n  let cost = 0;\n  while (heap.size > 1) {\n    const merged = heap.pop() + heap.pop();\n    cost += merged;\n    heap.push(merged);\n  }\n  return cost;\n}",
        ),
        p(
          "힙 연산이 n번 정도 일어나므로 O(n log n)입니다. 매번 배열을 정렬하면 O(n² log n)이 되어 10만 개에서 느립니다.",
        ),
      ),
      step(
        "힙 만들기",
        p(
          "자바스크립트에는 기본 힙이 없습니다. 배열의 i번 칸의 자식을 2i+1, 2i+2로 보고, 넣을 때는 위로(sift up), 꺼낼 때는 마지막 값을 맨 위에 올린 뒤 아래로(sift down) 자리를 찾게 하면 됩니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(spools) {\n  const a = [...spools];\n  let cost = 0;\n  while (a.length > 1) {\n    a.sort((x, y) => x - y);\n    const merged = a.shift() + a.shift();\n    cost += merged;\n    a.push(merged);\n  }\n  return cost;\n}\n",
  },
  {
    slug: "even-cuts",
    title: "같은 길이로 자르기",
    level: 3,
    tags: ["이분 탐색"],
    summary: "실을 같은 길이로 잘라 k조각 이상 얻을 때 가능한 가장 긴 길이를 찾습니다.",
    statement: doc(
      p(
        "길이가 다른 실 여러 가닥을 모두 같은 정수 길이 L로 잘라 조각을 만듭니다. 남는 자투리는 버립니다.",
      ),
      p(
        "조각을 ",
        t("k개 이상", "bold"),
        " 얻을 수 있는 가장 큰 L을 돌려주세요. L = 1로도 k개를 얻지 못하면 0을 돌려줍니다.",
      ),
      h(3, "입력"),
      ul(
        [
          t("threads", "code"),
          ": 실 길이 배열 (길이 1 이상 10,000 이하, 각 값은 1 이상 1,000,000,000 이하)",
        ],
        [t("k", "code"), ": 필요한 조각 수 (1 이상 1,000,000 이하)"],
      ),
      h(3, "출력"),
      p("가능한 가장 큰 정수 길이, 또는 0"),
    ),
    starterCode: starter("threads, k", "0"),
    examples: [c([[9, 7, 5], 4], 4), c([[3, 3], 7], 0)],
    hiddenTests: [
      c([[10], 1], 10),
      c([[10], 3], 3),
      c([[1, 1, 1], 3], 1),
      c([[1, 1, 1], 4], 0),
      c([[100, 200, 300], 6], 100),
      c([[1000000000], 2], 500000000),
      c([[5, 5, 5, 5], 8], 2),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "L이 길수록 조각 수는 줄어듭니다. 'L이면 k개를 얻을 수 있는가?'의 답은 어떤 길이까지 '예'였다가 그 뒤로 계속 '아니오'입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[9, 7, 5], k = 4에서 L = 4이면 2 + 1 + 1 = 4개라 됩니다. L = 5이면 1 + 1 + 1 = 3개라 안 됩니다. 답은 4입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "L을 1부터 하나씩 늘리면 최대 10억 번을 봐야 합니다. 대신 '예'에서 '아니오'로 바뀌는 경계를 이분 탐색으로 찾습니다. 한 번 확인하는 데 O(n)입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(
          "function solution(threads, k) {\n  const pieces = (L) => threads.reduce((sum, t) => sum + Math.floor(t / L), 0);\n  let lo = 0, hi = Math.max(...threads); // lo는 늘 '가능', 0은 답이 없음을 뜻함\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi + 1) / 2);\n    if (pieces(mid) >= k) lo = mid; else hi = mid - 1;\n  }\n  return lo;\n}",
        ),
        p("탐색 범위가 최대 10억이라 약 30번 확인합니다. 전체 O(n log M)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        p(
          "가운데 값을 (lo + hi + 1) / 2로 올림해야 lo = mid일 때 범위가 줄어 무한 반복에 빠지지 않습니다.",
        ),
      ),
    ],
    referenceSolution:
      "function solution(threads, k) {\n  let lo = 1, hi = Math.max(...threads), best = 0;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    let count = 0;\n    for (const t of threads) count += Math.floor(t / mid);\n    if (count >= k) { best = mid; lo = mid + 1; } else hi = mid - 1;\n  }\n  return best;\n}\n",
  },
];

/** 공개하지 않은(작성 중) 문제의 예. 백오피스에서 공개 전환을 보여 준다. */
export const draftProblem: SeedProblem = {
  slug: "spiral-embroidery",
  title: "나선 자수 (작성 중)",
  level: 2,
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
