import { codeBlock, doc, h, md, p, t, ul } from "./markdown";
import { c, editorial, type SeedProblem, starter, step } from "./shared";

// Lv.1 입문
// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, level-1.test.ts가 참고 풀이·모범 답안·해설 코드로 모두 다시 확인한다.

const mirrorAnswer =
  "function solution(pattern) {\n  // 양 끝에서 가운데로 다가가며 한 쌍씩 비교한다.\n  let left = 0;\n  let right = pattern.length - 1;\n  while (left < right) {\n    if (pattern[left] !== pattern[right]) return false;\n    left++;\n    right--;\n  }\n  return true;\n}";
const spreadAnswer =
  "function solution(lengths) {\n  // 가장 긴 값과 가장 짧은 값을 한 번에 찾는다.\n  let longest = lengths[0];\n  let shortest = lengths[0];\n  for (const length of lengths) {\n    if (length > longest) longest = length;\n    if (length < shortest) shortest = length;\n  }\n  return longest - shortest;\n}";
const buttonAnswer =
  "function solution(buttons) {\n  // 색마다 단추 수를 세고, 두 개씩 묶을 수 있는 수를 더한다.\n  const counts = new Map();\n  for (const color of buttons) counts.set(color, (counts.get(color) ?? 0) + 1);\n  let pairs = 0;\n  for (const count of counts.values()) pairs += Math.floor(count / 2);\n  return pairs;\n}";
const longMirror = `${"ab".repeat(25_000)}${"ba".repeat(25_000)}`;
const spreadMany = Array.from({ length: 10_000 }, (_, i) => ((i * 37) % 10_000) + 1);

export const level1Problems: SeedProblem[] = [
  {
    slug: "long-threads",
    title: "긴 실만 모으기",
    level: 1,
    publishedAt: "2026-11-01T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
      // 1.5.0: 마크다운 표로 입력에 따른 결과를 한눈에 보여 준다.
      md(
        [
          "### 한눈에 보기",
          "",
          "| 실 길이 | k | 쓸 수 있나 |",
          "| ---: | ---: | :---: |",
          "| 3 | 5 | 아니요 |",
          "| 5 | 5 | 예(같아도 포함) |",
          "| 8 | 5 | 예 |",
        ].join("\n"),
      ),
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
        // 1.5.0: 마크다운 수식(KaTeX)으로 복잡도를 적는다.
        md("배열을 한 번 훑으므로 시간은 $O(n)$, 추가 공간은 $O(1)$입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["빈 배열이면 반복문이 돌지 않고 0을 돌려줍니다."],
          ["k와 길이가 같은 실을 빼먹지 않았는지 확인합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "조건을 만족하는 값만 더하는 '거르고 모으기' 문제입니다. 배열을 한 번 훑으며 길이가 k 이상인지 보고, 맞으면 합계에 더합니다.",
        ),
      ],
      keyIdea: [p("'이상'은 경계 k를 포함합니다. 비교 연산자 하나(>=)가 답을 가릅니다.")],
      time: "O(n)",
      space: "O(1)",
      complexityNote: "실 n개를 한 번씩만 보고, 합계 변수 하나만 씁니다.",
      pitfalls: [
        "> k로 비교해 길이가 정확히 k인 실을 빼먹습니다.",
        "빈 배열에서 reduce에 초깃값을 주지 않아 오류가 납니다.",
      ],
      javascript:
        "function solution(lengths, k) {\n  // 길이가 k 이상인 실만 합계에 더한다.\n  let sum = 0;\n  for (const length of lengths) {\n    if (length >= k) sum += length;\n  }\n  return sum;\n}\n",
    }),
    referenceSolution:
      "function solution(lengths, k) {\n  return lengths.filter((length) => length >= k).reduce((sum, length) => sum + length, 0);\n}\n",
  },
  {
    slug: "count-knots",
    title: "매듭 세기",
    level: 1,
    publishedAt: "2026-11-02T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "문자열을 왼쪽부터 읽으며 'o'가 새로 시작되는 순간만 셉니다. 바로 앞 글자가 'o'가 아닌데 지금 글자가 'o'이면 새 매듭입니다.",
        ),
      ],
      keyIdea: [
        p(
          "덩어리 수 = 덩어리가 시작되는 지점의 수입니다. 연속 구간 문제는 '시작점'을 세면 간단해집니다.",
        ),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote:
        "글자마다 앞 글자와 한 번 비교합니다. split을 쓰면 조각 배열만큼 O(n) 공간이 더 듭니다.",
      pitfalls: [
        "'o'의 개수를 그대로 세어 붙어 있는 매듭을 여러 개로 셉니다.",
        "빈 문자열이나 'o'로 시작·끝나는 경우를 따로 처리하다가 하나를 놓칩니다.",
      ],
      javascript:
        "function solution(rope) {\n  let count = 0;\n  for (let i = 0; i < rope.length; i++) {\n    // 앞 글자가 'o'가 아닌 곳에서 'o'가 나오면 새 매듭이 시작된다.\n    if (rope[i] === 'o' && rope[i - 1] !== 'o') count++;\n  }\n  return count;\n}\n",
    }),
    referenceSolution:
      "function solution(rope) {\n  return rope.split('-').filter((part) => part.length > 0).length;\n}\n",
  },
  {
    slug: "spool-ranking",
    title: "실패 순위표",
    level: 1,
    publishedAt: "2026-11-03T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "먼저 색마다 몇 번 나왔는지 객체(해시)에 셉니다. 그다음 색 이름 목록을 '횟수 내림차순, 같으면 이름 오름차순' 기준으로 정렬합니다.",
        ),
      ],
      keyIdea: [
        p(
          "정렬 비교 함수에 기준을 순서대로 이어 붙입니다. 첫 기준이 같을 때(차가 0일 때)만 다음 기준을 봅니다.",
        ),
      ],
      time: "O(n + k log k)",
      space: "O(k)",
      complexityNote:
        "n은 기록 수, k는 서로 다른 색 수입니다. 세기는 O(n), 정렬은 O(k log k)입니다.",
      pitfalls: [
        "localeCompare를 쓰면 환경에 따라 순서가 달라질 수 있습니다. 문제는 문자 코드 순이므로 < 비교를 씁니다.",
        "횟수만으로 정렬해 동률일 때 순서가 입력 순서에 따라 달라집니다.",
      ],
      javascript:
        "function solution(colors) {\n  // 1) 색마다 쓴 횟수를 센다.\n  const counts = new Map();\n  for (const color of colors) counts.set(color, (counts.get(color) ?? 0) + 1);\n  // 2) 횟수 내림차순, 같으면 이름의 문자 코드 순으로 정렬한다.\n  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || (a < b ? -1 : a > b ? 1 : 0));\n}\n",
    }),
    referenceSolution:
      "function solution(colors) {\n  const counts = {};\n  for (const color of colors) counts[color] = (counts[color] || 0) + 1;\n  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1));\n}\n",
  },
  {
    slug: "mirror-thread",
    title: "거울 무늬 실",
    level: 1,
    publishedAt: "2026-11-14T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["문자열", "투 포인터"],
    summary: "실에 새긴 무늬가 앞에서 읽어도 뒤에서 읽어도 같은지 확인합니다.",
    statement: doc(
      p(
        "염색 공방에서 실 한 가닥에 글자 무늬를 새겼습니다. 실을 거꾸로 걸어도 무늬가 똑같이 보이면 ",
        t("거울 무늬", "bold"),
        "라고 부릅니다.",
      ),
      p("무늬가 거울 무늬이면 true, 아니면 false를 돌려주는 solution 함수를 완성하세요."),
      h(3, "입력"),
      ul([t("pattern", "code"), ": 영어 대소문자로 된 무늬 문자열 (길이 0 이상 100,000 이하)"]),
      h(3, "출력"),
      p("거울 무늬이면 true, 아니면 false"),
      h(3, "규칙"),
      ul(
        ["대문자와 소문자는 다른 글자로 봅니다('A'와 'a'는 다름)."],
        ["빈 문자열과 글자 하나짜리 무늬는 거울 무늬입니다."],
      ),
    ),
    starterCode: starter("pattern", "false"),
    examples: [c(["abcba"], true), c(["knot"], false), c(["xyyx"], true)],
    hiddenTests: [
      c([""], true),
      c(["q"], true),
      c(["Aa"], false),
      c(["zz"], true),
      c(["abca"], false),
      c(["racecaR"], false),
      c([longMirror], true),
      c([`${longMirror}c`], false),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "앞에서 i번째 글자와 뒤에서 i번째 글자가 모두 같으면 거울 무늬입니다. 대소문자는 구분합니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "abcba는 a=a, b=b를 확인하면 가운데 c만 남아 거울 무늬입니다. knot은 첫 쌍 k와 t부터 달라 바로 false입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(mirrorAnswer),
        p("두 포인터가 가운데에서 만날 때까지 n/2번 비교하므로 O(n), 추가 공간은 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["빈 문자열에서 pattern.length - 1은 -1이므로 반복문이 돌지 않고 true가 됩니다."],
          ["toLowerCase로 바꾸면 'Aa'를 거울 무늬로 잘못 판단합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "문자열을 뒤집어 비교해도 되지만, 양 끝에서 가운데로 다가가며 한 쌍씩 비교하면 새 문자열을 만들지 않고 다른 쌍을 찾는 즉시 멈출 수 있습니다.",
        ),
      ],
      keyIdea: [
        p("거울 무늬는 '대칭 위치의 글자 쌍이 모두 같다'와 같은 말입니다. 쌍은 n/2개뿐입니다."),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote: "포인터 두 개만 움직입니다. split·reverse·join을 쓰면 O(n) 공간이 더 듭니다.",
      pitfalls: [
        "대소문자를 무시해 'Aa'를 거울 무늬로 판단합니다.",
        "while 조건을 left <= right로 두어도 맞지만, 가운데 글자를 자기 자신과 비교하는 불필요한 반복이 생깁니다.",
      ],
      javascript: `${mirrorAnswer}\n`,
    }),
    referenceSolution:
      "function solution(pattern) {\n  return pattern === [...pattern].reverse().join('');\n}\n",
  },
  {
    slug: "thread-spread",
    title: "실 길이의 폭",
    level: 1,
    publishedAt: "2026-11-14T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["배열"],
    summary: "가장 긴 실과 가장 짧은 실의 길이 차이를 구합니다.",
    statement: doc(
      p("실 상자에 길이가 다른 실들이 들어 있습니다. 실 길이가 얼마나 들쭉날쭉한지 알고 싶습니다."),
      p("가장 긴 실의 길이에서 가장 짧은 실의 길이를 뺀 값을 돌려주는 solution 함수를 완성하세요."),
      h(3, "입력"),
      ul([
        t("lengths", "code"),
        ": 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 1,000,000 이하)",
      ]),
      h(3, "출력"),
      p("가장 긴 길이 − 가장 짧은 길이. 실이 하나뿐이면 0입니다."),
    ),
    starterCode: starter("lengths", "-1"),
    examples: [c([[4, 9, 2, 7]], 7), c([[5]], 0)],
    hiddenTests: [
      c([[3, 3, 3]], 0),
      c([[1, 1_000_000]], 999_999),
      c([[1_000_000, 1]], 999_999),
      c([[10, 20, 30, 40, 50]], 40),
      c([[50, 40, 30, 20, 10]], 40),
      c([spreadMany], 9_999),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("최댓값과 최솟값을 알면 답은 둘의 차입니다. 실은 적어도 하나 있습니다."),
      ),
      step(
        "작은 예로 따라가기",
        p("[4, 9, 2, 7]에서 가장 긴 실은 9, 가장 짧은 실은 2이므로 9 − 2 = 7입니다."),
      ),
      step(
        "코드와 복잡도",
        codeBlock(spreadAnswer),
        p("배열을 한 번 훑으며 두 값을 함께 갱신하므로 O(n), 추가 공간은 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["최댓값을 0, 최솟값을 0으로 시작하면 최솟값이 갱신되지 않습니다. 첫 원소로 시작합니다."],
          ["Math.max(...배열)은 원소가 아주 많으면 호출 인자 한도를 넘을 수 있습니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "정렬하면 첫 값과 끝 값이 바로 보이지만 O(n log n)이 듭니다. 한 번 훑으며 지금까지의 최댓값·최솟값을 함께 기억하면 충분합니다.",
        ),
      ],
      keyIdea: [
        p(
          "필요한 정보는 '가장 큰 값'과 '가장 작은 값' 두 개뿐이므로, 변수 두 개를 첫 원소로 시작해 갱신합니다.",
        ),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote: "원소마다 비교 두 번이면 됩니다. 정렬하면 O(n log n) 시간이 듭니다.",
      pitfalls: [
        "최솟값을 0으로 시작해 언제나 0이 남습니다.",
        "sort()를 비교 함수 없이 써서 숫자를 문자열 순서로 정렬합니다(10이 9보다 앞섬).",
      ],
      javascript: `${spreadAnswer}\n`,
    }),
    referenceSolution:
      "function solution(lengths) {\n  let hi = -Infinity, lo = Infinity;\n  for (const x of lengths) { if (x > hi) hi = x; if (x < lo) lo = x; }\n  return hi - lo;\n}\n",
  },
  {
    slug: "button-pairs",
    title: "단추 짝짓기",
    level: 1,
    publishedAt: "2026-11-14T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["해시", "배열"],
    summary: "같은 색 단추를 두 개씩 묶을 때 만들 수 있는 짝의 수를 셉니다.",
    statement: doc(
      p(
        "옷을 수선하려고 단추를 모았습니다. 단추는 ",
        t("같은 색끼리만", "bold"),
        " 두 개씩 짝을 지어 답니다.",
      ),
      p("단추 하나는 한 짝에만 쓸 수 있습니다. 만들 수 있는 짝의 최대 개수를 돌려주세요."),
      h(3, "입력"),
      ul([t("buttons", "code"), ": 단추 색 이름 배열 (0개 이상 100,000개 이하, 영어 소문자)"]),
      h(3, "출력"),
      p("만들 수 있는 짝의 수. 단추가 없으면 0입니다."),
    ),
    starterCode: starter("buttons", "-1"),
    examples: [c([["red", "blue", "red", "red", "blue"]], 2), c([["green"]], 0)],
    hiddenTests: [
      c([[]], 0),
      c([["ivory", "ivory"]], 1),
      c([["a", "b", "c", "d"]], 0),
      c([["navy", "navy", "navy", "navy", "navy"]], 2),
      c([["x", "y", "x", "y", "x", "y"]], 2),
      c([Array.from({ length: 100_000 }, (_, i) => `c${i % 3}`)], 49_999),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "색이 같아야 짝이 됩니다. 한 색의 단추가 c개이면 그 색으로 c를 2로 나눈 몫만큼 짝을 만듭니다.",
        ),
      ),
      step("작은 예로 따라가기", p("red 3개는 1짝(하나 남음), blue 2개는 1짝이라 모두 2짝입니다.")),
      step(
        "코드와 복잡도",
        codeBlock(buttonAnswer),
        p("세는 데 O(n), 색마다 몫을 더하는 데 O(k)이므로 O(n)입니다. 색 수 k만큼 공간을 씁니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["전체 단추 수를 2로 나누면 색이 다른 단추끼리도 짝을 짓게 됩니다."],
          ["홀수 개인 색은 하나가 남습니다. 몫은 Math.floor로 구합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "색마다 단추가 몇 개인지 알면 색끼리는 서로 영향을 주지 않으므로, 색별 짝 수를 따로 구해 더하면 됩니다.",
        ),
      ],
      keyIdea: [p("짝 수 = Σ ⌊색별 개수 / 2⌋. 개수 세기는 Map(해시)로 한 번에 합니다.")],
      time: "O(n)",
      space: "O(k)",
      complexityNote: "n은 단추 수, k는 서로 다른 색 수입니다. Map에 색마다 칸 하나를 씁니다.",
      pitfalls: [
        "전체 개수를 2로 나눠 색이 다른 단추도 짝으로 셉니다.",
        "정렬 뒤 이웃끼리 비교하는 방법은 맞지만, 짝을 만든 뒤 인덱스를 두 칸 건너뛰지 않으면 같은 단추를 두 번 씁니다.",
      ],
      javascript: `${buttonAnswer}\n`,
    }),
    referenceSolution:
      "function solution(buttons) {\n  const seen = new Set();\n  let pairs = 0;\n  for (const b of buttons) {\n    if (seen.has(b)) { seen.delete(b); pairs++; } else seen.add(b);\n  }\n  return pairs;\n}\n",
  },
];
