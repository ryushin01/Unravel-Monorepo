import { markdown } from "@unravel/domain";
import { bigInputs } from "./big-inputs";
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
  // 1.6.0: 처음부터 마크다운으로 쓴 문제(표·수식·코드 블록). 큰 입력은 big-inputs.ts.
  {
    slug: "cloth-overlap",
    title: "겹친 천 조각",
    level: 1,
    publishedAt: "2026-11-19T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["기하", "구현"],
    summary: "작업대에 놓인 직사각형 천 두 장이 겹친 넓이를 구합니다.",
    statement: markdown(
      "재단사가 작업대 위에 직사각형 천 두 장을 축에 맞춰 올려 두었습니다. 두 천이 **함께 덮고 있는 넓이**를 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `a`, `b`: 천 한 장을 `[x1, y1, x2, y2]`로 적은 배열. 왼쪽 아래 모서리가 $(x_1, y_1)$, 오른쪽 위 모서리가 $(x_2, y_2)$이고 $x_1 < x_2$, $y_1 < y_2$입니다.\n- 좌표는 $-10^9$ 이상 $2 \\times 10^9$ 이하의 정수입니다.\n\n### 출력\n\n겹친 넓이. 겹치지 않거나 변·꼭짓점만 맞닿으면 0입니다.\n\n### 한눈에 보기\n\n| a | b | 겹친 넓이 |\n| --- | --- | ---: |\n| `[0, 0, 4, 3]` | `[2, 1, 6, 5]` | 4 |\n| `[0, 0, 2, 2]` | `[2, 0, 4, 2]` | 0(변만 맞닿음) |",
    ),
    starterCode: starter("a, b", "0"),
    examples: [
      c(
        [
          [0, 0, 4, 3],
          [2, 1, 6, 5],
        ],
        4,
      ),
      c(
        [
          [0, 0, 2, 2],
          [3, 3, 5, 5],
        ],
        0,
      ),
    ],
    hiddenTests: [
      c(
        [
          [0, 0, 2, 2],
          [2, 0, 4, 2],
        ],
        0,
      ),
      c(
        [
          [0, 0, 10, 10],
          [2, 3, 5, 7],
        ],
        12,
      ),
      c(
        [
          [-5, -5, 5, 5],
          [-5, -5, 5, 5],
        ],
        100,
      ),
      c(
        [
          [0, 0, 4, 4],
          [1, -3, 3, 10],
        ],
        8,
      ),
      c(
        [
          [0, 0, 3, 3],
          [0, 3, 3, 6],
        ],
        0,
      ),
      c(
        [
          [-10, -10, -1, -1],
          [-4, -6, 8, 0],
        ],
        15,
      ),
      c(
        [
          [0, 0, 1000000000, 2],
          [999999999, 1, 2000000000, 3],
        ],
        1,
      ),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "두 직사각형이 함께 덮은 부분도 **직사각형**입니다. 그 가로와 세로만 알면 넓이는 곱셈 한 번입니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown(
          "`[0, 0, 4, 3]`과 `[2, 1, 6, 5]`에서 x 방향으로 겹친 구간은 2부터 4까지(길이 2), y 방향은 1부터 3까지(길이 2)라 넓이는 $2 \\times 2 = 4$입니다.",
        ),
      },
      {
        title: "겹친 구간 구하기",
        body: markdown(
          "한 축에서 겹친 구간의 왼쪽 끝은 두 왼쪽 끝 가운데 **큰 값**, 오른쪽 끝은 두 오른쪽 끝 가운데 **작은 값**입니다.\n\n$$\\text{가로} = \\min(a_{x2}, b_{x2}) - \\max(a_{x1}, b_{x1})$$\n\n이 값이 0 이하면 그 축에서 겹치지 않은 것입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(a, b) {\n  // 겹친 부분의 가로·세로는 '오른쪽 끝 중 작은 값 - 왼쪽 끝 중 큰 값'이다.\n  const width = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);\n  const height = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);\n  if (width <= 0 || height <= 0) return 0;\n  return width * height;\n}\n```\n\n계산 몇 번으로 끝나므로 시간·공간 모두 $O(1)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 가로나 세로 가운데 **하나라도** 0 이하면 넓이는 0입니다. 음수끼리 곱하면 양수가 되는 함정을 조심합니다.\n- 변만 맞닿은 경우(길이 0)도 겹치지 않은 것으로 봅니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "두 직사각형의 교집합도 축에 맞춘 직사각형이므로, x축과 y축에서 각각 겹친 구간 길이를 구해 곱합니다.",
      ),
      keyIdea: markdown(
        "겹친 구간 = [두 시작점의 최댓값, 두 끝점의 최솟값]. 길이가 양수일 때만 겹친 것입니다.",
      ),
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      complexityNote: "입력 크기와 상관없이 비교·뺄셈·곱셈 몇 번이면 끝납니다.",
      pitfalls: [
        "가로·세로가 모두 음수일 때 곱이 양수가 되어 틀린 넓이를 돌려줍니다.",
        "변만 맞닿은 경우를 겹친 것으로 셉니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(a, b) {\n  // 겹친 부분의 가로·세로는 '오른쪽 끝 중 작은 값 - 왼쪽 끝 중 큰 값'이다.\n  const width = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);\n  const height = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);\n  if (width <= 0 || height <= 0) return 0;\n  return width * height;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(a, b) {\n  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);\n  const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);\n  return w > 0 && h > 0 ? w * h : 0;\n}\n",
  },
  {
    slug: "stitch-compress",
    title: "땀 줄여 적기",
    level: 1,
    publishedAt: "2026-11-19T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["문자열", "구현"],
    summary: "같은 땀이 이어진 부분을 글자와 개수로 줄여 적은 길이를 구합니다.",
    statement: markdown(
      '자수 도안의 땀 순서를 소문자 문자열로 적었습니다. 같은 글자가 이어진 덩어리는 **글자 하나 뒤에 개수**를 붙여 줄여 적습니다. 덩어리 길이가 1이면 개수는 적지 않습니다.\n\n예를 들어 `"aaabcc"`는 `"a3bc2"`로 줄어듭니다. 줄여 적은 문자열의 길이를 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `pattern`: 영어 소문자 문자열 (0자 이상 10,000자 이하)\n\n### 출력\n\n줄여 적은 문자열의 길이. 개수가 두 자리 이상이면 자릿수만큼 길어집니다(예: 12개 → `a12`, 3글자).',
    ),
    starterCode: starter("pattern", "pattern.length"),
    examples: [c(["aaabcc"], 5), c(["abc"], 3)],
    hiddenTests: [
      c([""], 0),
      c(["z"], 1),
      c(["zzzzzzzzzz"], 3),
      c(["aabbaa"], 6),
      c(["abababab"], 8),
      c(
        [
          "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
        ],
        4,
      ),
      c([bigInputs.compressLong], 4005),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "줄여 적은 **문자열 자체**가 아니라 **길이**만 필요합니다. 덩어리마다 글자 1개, 그리고 개수가 2 이상이면 그 숫자의 자릿수를 더합니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown("`aaabcc` → 덩어리 `aaa`(1 + 1) · `b`(1) · `cc`(1 + 1) → 합계 5입니다."),
      },
      {
        title: "덩어리 찾기",
        body: markdown(
          "시작 위치 i에서 같은 글자가 끝나는 곳 j까지 오른쪽으로 갑니다. 덩어리 길이는 `j - i`이고, 다음 덩어리는 j에서 시작합니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(pattern) {\n  // 같은 글자가 이어진 덩어리마다 글자 1개 + (2개 이상이면) 개수의 자릿수만큼 길이가 생긴다.\n  let length = 0;\n  let i = 0;\n  while (i < pattern.length) {\n    let j = i;\n    while (j < pattern.length && pattern[j] === pattern[i]) j++;\n    const run = j - i;\n    length += 1 + (run > 1 ? String(run).length : 0);\n    i = j;\n  }\n  return length;\n}\n```\n\n각 글자를 한 번씩만 지나므로 시간은 $O(n)$, 추가 공간은 $O(1)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 빈 문자열이면 0입니다.\n- 개수가 10 이상이면 숫자가 두 글자 이상입니다. `String(run).length`로 자릿수를 셉니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "문자열을 왼쪽부터 훑으며 같은 글자의 덩어리를 하나씩 잘라 내고, 덩어리마다 줄여 적은 길이를 더합니다.",
      ),
      keyIdea: markdown(
        "덩어리 길이 r에 대해 기여는 `1 + (r > 1 ? r의 자릿수 : 0)`입니다. 실제 문자열을 만들 필요가 없습니다.",
      ),
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      complexityNote: "두 포인터 i·j가 모두 앞으로만 가므로 글자마다 한 번씩만 봅니다.",
      pitfalls: [
        "개수 1을 적어 `a1b1`처럼 길이를 늘립니다.",
        "개수를 항상 한 글자로 계산해 10개 이상인 덩어리에서 틀립니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(pattern) {\n  // 같은 글자가 이어진 덩어리마다 글자 1개 + (2개 이상이면) 개수의 자릿수만큼 길이가 생긴다.\n  let length = 0;\n  let i = 0;\n  while (i < pattern.length) {\n    let j = i;\n    while (j < pattern.length && pattern[j] === pattern[i]) j++;\n    const run = j - i;\n    length += 1 + (run > 1 ? String(run).length : 0);\n    i = j;\n  }\n  return length;\n}\n",
        },
      ],
    },
    referenceSolution:
      'function solution(pattern) {\n  return pattern.replace(/(.)\\1*/g, (run) => run[0] + (run.length > 1 ? String(run.length) : "")).length;\n}\n',
  },
  {
    slug: "needle-walk",
    title: "바늘 길 따라가기",
    level: 1,
    publishedAt: "2026-11-19T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["구현", "시뮬레이션"],
    summary: "위·아래·왼쪽·오른쪽 명령대로 움직인 바늘이 처음 자리에서 얼마나 떨어졌는지 구합니다.",
    statement: markdown(
      "자수 기계의 바늘이 $(0, 0)$에서 시작해 명령 문자열을 한 글자씩 따라 한 칸씩 움직입니다.\n\n| 글자 | 움직임 |\n| :---: | --- |\n| `U` | 위로 한 칸 ($y + 1$) |\n| `D` | 아래로 한 칸 ($y - 1$) |\n| `L` | 왼쪽으로 한 칸 ($x - 1$) |\n| `R` | 오른쪽으로 한 칸 ($x + 1$) |\n\n모든 명령을 마친 뒤 바늘이 처음 자리에서 떨어진 **맨해튼 거리** $|x| + |y|$를 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `moves`: `U`·`D`·`L`·`R`로 된 문자열 (0자 이상 20,000자 이하)\n\n### 출력\n\n마지막 위치의 $|x| + |y|$",
    ),
    starterCode: starter("moves", "moves.length"),
    examples: [c(["UURDL"], 1), c(["LR"], 0)],
    hiddenTests: [
      c([""], 0),
      c(["U"], 1),
      c(["DDDLLL"], 6),
      c(["RRRRUUULLLLLLL"], 6),
      c(["UDUDUDLRLR"], 0),
      c([bigInputs.walkLong], 77),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "지나간 길이 아니라 **마지막 위치**만 중요합니다. 같은 칸을 여러 번 지나도 상관없습니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown("`UURDL`: (0,1) → (0,2) → (1,2) → (1,1) → (0,1). 거리는 $0 + 1 = 1$입니다."),
      },
      {
        title: "풀이 방법 고르기",
        body: markdown(
          "x·y 두 변수를 두고 글자마다 더하거나 뺍니다. 방향별 변화량을 객체로 두면 조건문 없이 쓸 수 있습니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(moves) {\n  // 방향마다 x·y 변화량을 표로 두고 한 글자씩 더한다.\n  const delta = { U: [0, 1], D: [0, -1], L: [-1, 0], R: [1, 0] };\n  let x = 0;\n  let y = 0;\n  for (const move of moves) {\n    const [dx, dy] = delta[move];\n    x += dx;\n    y += dy;\n  }\n  return Math.abs(x) + Math.abs(y);\n}\n```\n\n명령을 한 번씩 보므로 시간은 $O(n)$, 공간은 $O(1)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 빈 문자열이면 움직이지 않아 0입니다.\n- 마지막에 절댓값을 씌우지 않으면 왼쪽·아래로 간 경우 음수가 나옵니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown("바늘의 좌표 (x, y)를 명령마다 갱신하고 끝에서 |x| + |y|를 계산합니다."),
      keyIdea: markdown("덧셈은 순서와 상관없으므로 실제로는 R−L 개수와 U−D 개수만 있으면 됩니다."),
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      complexityNote: "명령 n개를 한 번씩 읽고, 좌표 두 개만 저장합니다.",
      pitfalls: [
        "절댓값을 빼먹어 음수 거리를 돌려줍니다.",
        "U/D의 부호를 바꿔 적어도 답은 같지만, L/R과 섞어 x·y를 헷갈리면 틀립니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(moves) {\n  // 방향마다 x·y 변화량을 표로 두고 한 글자씩 더한다.\n  const delta = { U: [0, 1], D: [0, -1], L: [-1, 0], R: [1, 0] };\n  let x = 0;\n  let y = 0;\n  for (const move of moves) {\n    const [dx, dy] = delta[move];\n    x += dx;\n    y += dy;\n  }\n  return Math.abs(x) + Math.abs(y);\n}\n",
        },
      ],
    },
    referenceSolution:
      'function solution(moves) {\n  let x = 0, y = 0;\n  for (const m of moves) {\n    if (m === "U") y++;\n    else if (m === "D") y--;\n    else if (m === "L") x--;\n    else if (m === "R") x++;\n  }\n  return Math.abs(x) + Math.abs(y);\n}\n',
  },
  {
    slug: "patch-perimeter",
    title: "조각천 둘레",
    level: 1,
    publishedAt: "2026-11-19T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["격자", "구현"],
    summary: "격자 위에 놓인 천 칸들의 바깥 둘레 길이를 모두 더합니다.",
    statement: markdown(
      "격자 도안에서 `#`은 천이 덮인 칸, `.`은 빈칸입니다. 천 칸의 변 가운데 **빈칸이나 격자 바깥과 맞닿은 변**의 수(둘레)를 모두 더해 돌려주는 solution 함수를 완성하세요. 천 조각이 여러 개면 모두 더하고, 조각 안쪽 구멍 둘레도 셉니다.\n\n### 입력\n\n- `grid`: 길이가 같은 문자열 배열 (행 1개 이상 60개 이하, 열 1개 이상 60개 이하, 글자는 `#` 또는 `.`)\n\n### 출력\n\n둘레의 합\n\n### 예\n\n```text\n##\n#.\n```\n\n천 칸 3개 × 4변 = 12에서 서로 맞닿은 변 2쌍(4변)을 빼면 8입니다.",
    ),
    starterCode: starter("grid", "0"),
    examples: [c([["##", "#."]], 8), c([["#.#"]], 8)],
    hiddenTests: [
      c([["."]], 0),
      c([["#"]], 4),
      c([["###", "###", "###"]], 12),
      c([["#.#", ".#.", "#.#"]], 20),
      c([["....", ".##.", ".##.", "...."]], 8),
      c([["#", "#", "#", ".", "#"]], 12),
      c([bigInputs.islandsGrid], 5760),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown("칸 하나는 변이 4개입니다. 이웃한 천 칸과 맞닿은 변은 둘레가 아닙니다."),
      },
      {
        title: "두 가지 방법",
        body: markdown(
          "1. 천 칸마다 네 이웃을 보고 천이 아닌 쪽 변을 센다.\n2. 천 칸 수 × 4에서, 서로 맞닿은 쌍의 수 × 2를 뺀다.\n\n두 번째는 오른쪽·아래 이웃만 보면 쌍을 한 번씩만 셉니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown("`#.#` 한 줄이면 칸 2개가 떨어져 있어 $2 \\times 4 = 8$입니다."),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          '```javascript\nfunction solution(grid) {\n  // 천 칸 하나는 변이 4개다. 오른쪽·아래 이웃도 천이면 맞닿은 변 2개(양쪽 하나씩)가 둘레에서 빠진다.\n  let cells = 0;\n  let shared = 0;\n  for (let r = 0; r < grid.length; r++) {\n    for (let c = 0; c < grid[r].length; c++) {\n      if (grid[r][c] !== "#") continue;\n      cells++;\n      if (grid[r][c + 1] === "#") shared++;\n      if (r + 1 < grid.length && grid[r + 1][c] === "#") shared++;\n    }\n  }\n  return cells * 4 - shared * 2;\n}\n```\n\n칸마다 상수 번 비교하므로 시간은 $O(R \\times C)$, 공간은 $O(1)$입니다.',
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 마지막 행에서 아래 이웃을 볼 때 `grid[r + 1]`이 없으므로 행 범위를 먼저 확인합니다.\n- 맞닿은 쌍 하나는 변 **2개**(양쪽 칸에서 하나씩)를 지웁니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "천 칸 수와 '오른쪽·아래로 맞닿은 천 칸 쌍'의 수를 세어 4 × 칸 − 2 × 쌍으로 둘레를 구합니다.",
      ),
      keyIdea: markdown(
        "맞닿은 쌍마다 두 칸이 변을 하나씩 잃습니다. 오른쪽·아래만 보면 각 쌍을 정확히 한 번 셉니다.",
      ),
      timeComplexity: "O(R × C)",
      spaceComplexity: "O(1)",
      complexityNote: "격자 칸마다 이웃 두 개만 확인합니다.",
      pitfalls: [
        "네 방향을 모두 보며 쌍을 세어 같은 쌍을 두 번 뺍니다.",
        "격자 바깥을 확인하지 않아 마지막 행에서 오류가 납니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: 'function solution(grid) {\n  // 천 칸 하나는 변이 4개다. 오른쪽·아래 이웃도 천이면 맞닿은 변 2개(양쪽 하나씩)가 둘레에서 빠진다.\n  let cells = 0;\n  let shared = 0;\n  for (let r = 0; r < grid.length; r++) {\n    for (let c = 0; c < grid[r].length; c++) {\n      if (grid[r][c] !== "#") continue;\n      cells++;\n      if (grid[r][c + 1] === "#") shared++;\n      if (r + 1 < grid.length && grid[r + 1][c] === "#") shared++;\n    }\n  }\n  return cells * 4 - shared * 2;\n}\n',
        },
      ],
    },
    referenceSolution:
      'function solution(grid) {\n  let total = 0;\n  const at = (r, c) => r >= 0 && r < grid.length && c >= 0 && c < grid[r].length && grid[r][c] === "#";\n  for (let r = 0; r < grid.length; r++)\n    for (let c = 0; c < grid[r].length; c++)\n      if (grid[r][c] === "#")\n        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!at(r + dr, c + dc)) total++;\n  return total;\n}\n',
  },
];
