import { markdown } from "@unravel/domain";
import { bigInputs } from "./big-inputs";
import { codeBlock, doc, h, p, t, ul } from "./markdown";
import { c, editorial, type SeedProblem, starter, step } from "./shared";

// Lv.3 중급
// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, level-3.test.ts가 참고 풀이·모범 답안·해설 코드로 모두 다시 확인한다.

const treeAnswer =
  "function solution(parents) {\n  // 부모 배열을 자식 목록으로 바꾸고 뿌리를 찾는다.\n  const children = parents.map(() => []);\n  let root = -1;\n  parents.forEach((parent, node) => {\n    if (parent === -1) root = node;\n    else children[parent].push(node);\n  });\n  // 뿌리에서 한 층씩 내려가며 층 수를 센다(재귀 없이).\n  let level = [root];\n  let height = 0;\n  while (level.length > 0) {\n    height++;\n    const next = [];\n    for (const node of level) next.push(...children[node]);\n    level = next;\n  }\n  return height;\n}";
const chain = Array.from({ length: 50_000 }, (_, i) => i - 1);
const reversedChain = Array.from({ length: 50_000 }, (_, i) => (i === 49_999 ? -1 : i + 1));
const star = Array.from({ length: 50_000 }, (_, i) => (i === 0 ? -1 : 0));
const fullBinary = Array.from({ length: 32_767 }, (_, i) =>
  i === 0 ? -1 : Math.floor((i - 1) / 2),
);

export const level3Problems: SeedProblem[] = [
  {
    slug: "balanced-stitches",
    title: "바느질 짝 맞추기",
    level: 3,
    publishedAt: "2026-11-04T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "왼쪽부터 읽으며 여는 괄호는 스택에 쌓고, 닫는 괄호가 오면 스택 맨 위가 같은 종류의 여는 괄호인지 확인합니다. 끝까지 읽은 뒤 스택이 비어 있어야 합니다.",
        ),
      ],
      keyIdea: [
        p(
          "가장 나중에 연 바늘땀이 가장 먼저 닫혀야 합니다. 이 '나중에 들어온 것이 먼저'라는 성질이 곧 스택입니다.",
        ),
      ],
      time: "O(n)",
      space: "O(n)",
      complexityNote:
        "글자마다 push 또는 pop 한 번입니다. 여는 괄호만 있으면 스택에 n개가 쌓입니다.",
      pitfalls: [
        "괄호 종류별 개수만 세면 '([)]'처럼 순서가 엇갈린 경우를 올바르다고 판단합니다.",
        "끝난 뒤 스택에 여는 괄호가 남았는지 확인하지 않습니다.",
        "빈 스택에서 닫는 괄호가 오면 pop()이 undefined를 돌려주는데, 이를 비교하지 않고 넘어갑니다.",
      ],
      javascript:
        "function solution(pattern) {\n  // 닫는 괄호마다 짝이 되는 여는 괄호를 적어 둔다.\n  const pair = { ')': '(', ']': '[', '}': '{' };\n  const stack = [];\n  for (const ch of pattern) {\n    if (ch in pair) {\n      // 가장 최근에 연 괄호가 같은 종류여야 한다.\n      if (stack.pop() !== pair[ch]) return false;\n    } else {\n      stack.push(ch);\n    }\n  }\n  return stack.length === 0;\n}\n",
    }),
    referenceSolution:
      "function solution(pattern) {\n  const open = '([{';\n  const close = ')]}';\n  const stack = [];\n  for (const ch of pattern) {\n    const i = close.indexOf(ch);\n    if (i === -1) stack.push(ch);\n    else if (stack.pop() !== open[i]) return false;\n  }\n  return stack.length === 0;\n}\n",
  },
  {
    slug: "unbroken-thread",
    title: "끊기지 않은 실",
    level: 3,
    publishedAt: "2026-11-05T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "구간의 오른쪽 끝을 한 칸씩 늘리면서, 같은 글자가 생기면 왼쪽 끝을 그 글자의 이전 위치 바로 다음으로 당깁니다. 매번 구간 길이로 최댓값을 갱신합니다.",
        ),
      ],
      keyIdea: [
        p(
          "글자마다 '마지막으로 본 위치'를 기억하면 왼쪽 끝을 한 번에 건너뛸 수 있습니다. 왼쪽 끝은 뒤로 가지 않으므로 두 포인터가 각각 n번만 움직입니다.",
        ),
      ],
      time: "O(n)",
      space: "O(σ)",
      complexityNote:
        "σ는 글자 종류 수(소문자 26)입니다. 모든 구간을 보면 O(n²)이라 10만 글자에서 느립니다.",
      pitfalls: [
        "이전 위치가 이미 구간 밖(start보다 앞)인데도 start를 뒤로 당겨 구간이 오히려 길어집니다.",
        "빈 문자열에서 0이 아닌 값을 돌려줍니다.",
      ],
      javascript:
        "function solution(beads) {\n  const last = new Map(); // 글자 → 마지막으로 본 위치\n  let start = 0;\n  let best = 0;\n  for (let end = 0; end < beads.length; end++) {\n    const seen = last.get(beads[end]);\n    // 같은 글자가 지금 구간 안에 있으면 그 다음 칸부터 다시 시작한다.\n    if (seen !== undefined && seen >= start) start = seen + 1;\n    last.set(beads[end], end);\n    best = Math.max(best, end - start + 1);\n  }\n  return best;\n}\n",
    }),
    referenceSolution:
      "function solution(beads) {\n  let best = 0;\n  let start = 0;\n  const seen = {};\n  for (let i = 0; i < beads.length; i++) {\n    if (seen[beads[i]] !== undefined && seen[beads[i]] >= start) start = seen[beads[i]] + 1;\n    seen[beads[i]] = i;\n    if (i - start + 1 > best) best = i - start + 1;\n  }\n  return best;\n}\n",
  },
  {
    slug: "loom-window",
    title: "베틀 창",
    level: 3,
    publishedAt: "2026-11-06T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "첫 창의 합을 구한 뒤, 창을 한 칸 옮길 때마다 새로 들어온 값을 더하고 빠진 값을 뺍니다. 매번 합으로 최댓값을 갱신합니다.",
        ),
      ],
      keyIdea: [
        p(
          "이웃한 두 창은 k − 1칸을 함께 씁니다. 겹치는 부분을 다시 더하지 않으면 창마다 O(1)입니다.",
        ),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote: "창마다 다시 더하면 O(nk)로, n = k/2 = 5만일 때 25억 번 더하게 됩니다.",
      pitfalls: [
        "최댓값을 0으로 시작해 모든 합이 음수인 경우 0을 돌려줍니다.",
        "창의 마지막 시작 위치(n − k)를 빠뜨려 마지막 창을 보지 않습니다.",
      ],
      javascript:
        "function solution(tension, k) {\n  // 첫 창의 합\n  let sum = 0;\n  for (let i = 0; i < k; i++) sum += tension[i];\n  let best = sum;\n  // 한 칸씩 옮기며 들어온 값은 더하고 빠진 값은 뺀다.\n  for (let i = k; i < tension.length; i++) {\n    sum += tension[i] - tension[i - k];\n    if (sum > best) best = sum;\n  }\n  return best;\n}\n",
    }),
    referenceSolution:
      "function solution(tension, k) {\n  let best = -Infinity;\n  for (let i = 0; i + k <= tension.length; i++) {\n    let sum = 0;\n    for (let j = i; j < i + k; j++) sum += tension[j];\n    best = Math.max(best, sum);\n  }\n  return best;\n}\n",
  },
  {
    slug: "tangled-pairs",
    title: "엉킨 두 끝",
    level: 3,
    publishedAt: "2026-11-07T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "왼쪽부터 꼬리표를 보며, 지금 꼬리표와 짝이 되는 값(target − 지금 값)이 앞에서 몇 번 나왔는지 더합니다. 그다음 지금 값을 횟수 표에 넣습니다.",
        ),
      ],
      keyIdea: [
        p(
          "쌍 (i, j)를 j 쪽에서 셉니다. 앞에서 본 값만 횟수 표에 있으므로 같은 쌍을 두 번 세지 않고, 자기 자신과 짝짓지도 않습니다.",
        ),
      ],
      time: "O(n)",
      space: "O(n)",
      complexityNote:
        "두 겹 반복은 O(n²)이라 10만 개에서 50억 쌍을 봅니다. 해시 표로 짝의 수를 바로 찾습니다.",
      pitfalls: [
        "값을 먼저 표에 넣고 짝을 찾아 target이 짝수일 때 자기 자신과 짝지어 셉니다.",
        "짝이 있는지(존재)만 보고 횟수를 더하지 않아 같은 값이 여러 개일 때 덜 셉니다.",
      ],
      javascript:
        "function solution(tags, target) {\n  const seen = new Map(); // 값 → 지금까지 나온 횟수\n  let count = 0;\n  for (const tag of tags) {\n    // 앞에서 나온 짝의 수만큼 쌍이 생긴다.\n    count += seen.get(target - tag) ?? 0;\n    seen.set(tag, (seen.get(tag) ?? 0) + 1);\n  }\n  return count;\n}\n",
    }),
    referenceSolution:
      "function solution(tags, target) {\n  let count = 0;\n  for (let i = 0; i < tags.length; i++) {\n    for (let j = i + 1; j < tags.length; j++) if (tags[i] + tags[j] === target) count++;\n  }\n  return count;\n}\n",
  },
  {
    slug: "knot-stairs",
    title: "매듭 계단",
    level: 3,
    publishedAt: "2026-11-08T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "n번째 매듭에 닿는 마지막 한 걸음은 1·2·3칸 가운데 하나입니다. 그래서 n까지 가는 방법 수는 n−1, n−2, n−3까지 가는 방법 수의 합입니다. 작은 n부터 차례로 채웁니다.",
        ),
      ],
      keyIdea: [
        p(
          "f(n) = f(n−1) + f(n−2) + f(n−3), f(0) = 1. 직전 세 값만 있으면 되므로 변수 세 개로 충분합니다.",
        ),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote: "재귀를 메모 없이 쓰면 O(3ⁿ)입니다. 아래에서 위로 채우면 n번이면 끝납니다.",
      pitfalls: [
        "나머지 연산을 마지막에 한 번만 해 중간값이 Number.MAX_SAFE_INTEGER를 넘습니다.",
        "f(0)을 0으로 두어 f(1), f(2), f(3)이 틀립니다(바닥에 서 있는 방법은 1가지).",
        "재귀로 풀어 n = 10만에서 호출 깊이를 넘습니다.",
      ],
      javascript:
        "function solution(n) {\n  const MOD = 1_000_000_007;\n  // a, b, c = f(i-3), f(i-2), f(i-1). 처음에는 f(-2)=0, f(-1)=0, f(0)=1로 둔다.\n  let a = 0;\n  let b = 0;\n  let c = 1;\n  for (let i = 1; i <= n; i++) {\n    const next = (a + b + c) % MOD;\n    a = b;\n    b = c;\n    c = next;\n  }\n  return c;\n}\n",
    }),
    referenceSolution:
      "function solution(n) {\n  const MOD = 1000000007;\n  const f = [1, 1, 2];\n  for (let i = 3; i <= n; i++) f[i] = (f[i - 1] + f[i - 2] + f[i - 3]) % MOD;\n  return f[n];\n}\n",
  },
  {
    slug: "family-spool-depth",
    title: "실패 계보의 깊이",
    level: 3,
    publishedAt: "2026-11-16T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["트리", "BFS"],
    summary: "부모 번호로 적은 실패 계보에서 가장 긴 대물림의 길이를 구합니다.",
    statement: doc(
      p(
        "공방에서는 오래된 실패의 실을 덜어 새 실패를 만듭니다. 실을 덜어 준 실패를 부모, 받은 실패를 자식이라고 하면 계보는 트리가 됩니다.",
      ),
      p(
        t("parents[i]", "code"),
        "는 i번 실패의 부모 번호이고, 맨 처음 실패(뿌리)는 부모가 없어 −1입니다. 뿌리에서 가장 아래 실패까지 이어진 실패 수의 최댓값(트리의 높이)을 돌려주세요.",
      ),
      h(3, "입력"),
      ul([
        t("parents", "code"),
        ": 길이 n인 정수 배열 (n은 1 이상 50,000 이하). −1은 정확히 하나이고, 나머지 값은 0 이상 n−1 이하이며 사이클이 없습니다.",
      ]),
      h(3, "출력"),
      p("뿌리부터 가장 깊은 실패까지의 실패 수. 실패가 하나뿐이면 1입니다."),
    ),
    starterCode: starter("parents", "parents.length"),
    examples: [c([[-1, 0, 0, 1, 3]], 4), c([[-1]], 1)],
    hiddenTests: [
      c([[1, -1]], 2),
      c([[-1, 0, 0, 0]], 2),
      c([[2, 2, -1, 0, 0, 4]], 4),
      c([[3, 3, 3, -1]], 2),
      c([chain], 50_000),
      c([reversedChain], 50_000),
      c([star], 2),
      c([fullBinary], 15),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "부모 번호만 주어졌고 뿌리가 0번이라는 보장도 없습니다. 높이는 '간선 수'가 아니라 '실패 수'로 셉니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[-1, 0, 0, 1, 3]은 0 → 1 → 3 → 4로 이어지는 줄기가 가장 길어 4입니다. 2번은 0의 자식이라 깊이 2에서 끝납니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "부모 배열을 자식 목록으로 뒤집으면 뿌리에서 아래로 내려갈 수 있습니다. 층 단위로 내려가며(BFS) 층이 몇 개인지 세면 높이입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(treeAnswer),
        p("실패마다 자식 목록에 한 번 넣고 한 번 꺼내므로 O(n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "5만 개가 일렬로 이어진 계보에서 재귀 DFS는 호출 깊이 한도를 넘을 수 있습니다. 반복문으로 내려갑니다.",
          ],
          ["뿌리가 마지막 번호일 수도 있습니다. −1의 위치를 찾아야 합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "부모 → 자식 방향으로 간선을 다시 만들고, 뿌리에서 층별 탐색(BFS)을 해 층 수를 셉니다. 또는 각 실패의 깊이를 '부모 깊이 + 1'로 메모하며 구해도 됩니다.",
        ),
      ],
      keyIdea: [
        p(
          "트리의 높이 = 뿌리에서 시작한 BFS의 층 수입니다. 부모 배열은 위로만 갈 수 있으니 자식 목록으로 뒤집는 것이 첫걸음입니다.",
        ),
      ],
      time: "O(n)",
      space: "O(n)",
      complexityNote:
        "실패마다 자식 목록에 한 번 들어가고 한 층에서 한 번 꺼내집니다. 실패마다 뿌리까지 거슬러 오르면 일자 계보에서 O(n²)이 됩니다.",
      pitfalls: [
        "뿌리를 0번이라고 가정합니다.",
        "실패마다 뿌리까지 따라 올라가 깊이를 재서 일자 계보에서 O(n²) 시간 초과가 납니다.",
        "재귀 DFS로 5만 깊이를 내려가 RangeError(호출 스택 초과)가 납니다.",
        "높이를 간선 수로 세어 1 작은 값을 돌려줍니다.",
      ],
      javascript: `${treeAnswer}\n`,
    }),
    referenceSolution:
      "function solution(parents) {\n  const depth = new Array(parents.length).fill(0);\n  let best = 0;\n  for (let i = 0; i < parents.length; i++) {\n    const path = [];\n    let v = i;\n    while (v !== -1 && depth[v] === 0) { path.push(v); v = parents[v]; }\n    let d = v === -1 ? 0 : depth[v];\n    for (let j = path.length - 1; j >= 0; j--) depth[path[j]] = ++d;\n    if (depth[i] > best) best = depth[i];\n  }\n  return best;\n}\n",
  },
  // 1.6.0: 처음부터 마크다운으로 쓴 문제(표·수식·코드 블록). 큰 입력은 big-inputs.ts.
  {
    slug: "dye-routes",
    title: "염색 공방 가는 길",
    level: 3,
    publishedAt: "2026-11-21T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그래프", "다익스트라"],
    summary:
      "길마다 걸리는 시간이 다를 때 0번 공방에서 마지막 공방까지 가장 빨리 가는 시간을 구합니다.",
    statement: markdown(
      "공방 n곳(0번부터 n−1번)이 양방향 길로 이어져 있습니다. 길마다 지나는 데 걸리는 시간이 다릅니다. 0번 공방에서 출발해 **n−1번 공방에 도착하는 가장 짧은 시간**을 돌려주는 solution 함수를 완성하세요. 갈 수 없으면 −1입니다.\n\n### 입력\n\n- `n`: 공방 수 (1 이상 2,000 이하)\n- `roads`: `[a, b, time]` 배열 (0개 이상 6,000개 이하, $1 \\le time \\le 1{,}000$). 같은 두 공방 사이에 길이 여러 개일 수 있습니다.\n\n### 출력\n\n가장 짧은 시간, 갈 수 없으면 −1. n = 1이면 0입니다.",
    ),
    starterCode: starter("n, roads", "-1"),
    examples: [
      c(
        [
          4,
          [
            [0, 1, 4],
            [0, 2, 1],
            [2, 1, 2],
            [1, 3, 5],
          ],
        ],
        8,
      ),
      c([3, [[0, 1, 2]]], -1),
    ],
    hiddenTests: [
      c([1, []], 0),
      c(
        [
          2,
          [
            [0, 1, 7],
            [1, 0, 3],
          ],
        ],
        3,
      ),
      c(
        [
          5,
          [
            [0, 1, 1],
            [1, 2, 1],
            [2, 3, 1],
            [3, 4, 1],
            [0, 4, 10],
          ],
        ],
        4,
      ),
      c(
        [
          5,
          [
            [0, 4, 3],
            [0, 1, 1],
            [1, 4, 1],
          ],
        ],
        2,
      ),
      c(
        [
          6,
          [
            [0, 1, 2],
            [2, 3, 2],
            [4, 5, 2],
          ],
        ],
        -1,
      ),
      c(
        [
          4,
          [
            [0, 1, 5],
            [1, 2, 5],
            [2, 3, 5],
            [0, 3, 15],
          ],
        ],
        15,
      ),
      c([bigInputs.chainN, bigInputs.dyeEdges], 30),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "간선마다 가중치(시간)가 있고 모두 양수입니다. 가중치가 다르면 단순 BFS로는 최단 거리를 보장하지 못합니다.",
        ),
      },
      {
        title: "다익스트라의 생각",
        body: markdown(
          "아직 확정하지 않은 공방 가운데 **지금 가장 가까운** 공방은 다른 길로 더 빨리 갈 수 없습니다(가중치가 양수이므로). 그 공방을 확정하고 이웃의 거리를 줄입니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown(
          "예시 1: 0→2(1), 2→1(1+2=3) 덕분에 1번까지 3이 되고, 1→3을 더해 $3 + 5 = 8$입니다. 0→1(4)로 바로 가면 9라 더 깁니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(n, roads) {\n  // 다익스트라: 지금까지 가장 가까운 공방부터 꺼내 이웃 거리를 줄인다. 꺼낼 때는 이진 힙을 쓴다.\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, time] of roads) {\n    adj[a].push([b, time]);\n    adj[b].push([a, time]);\n  }\n  const dist = new Array(n).fill(Infinity);\n  dist[0] = 0;\n  const heap = [[0, 0]];\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        const l = i * 2 + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;\n        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  while (heap.length) {\n    const [d, u] = pop();\n    if (d > dist[u]) continue;\n    for (const [v, time] of adj[u]) {\n      if (d + time < dist[v]) {\n        dist[v] = d + time;\n        push([dist[v], v]);\n      }\n    }\n  }\n  return dist[n - 1] === Infinity ? -1 : dist[n - 1];\n}\n```\n\n이진 힙을 쓰면 시간 $O((V + E) \\log V)$, 공간 $O(V + E)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 힙에서 꺼낸 거리가 이미 기록된 거리보다 크면 낡은 항목이라 건너뜁니다.\n- 길이 하나도 없어도 n = 1이면 출발지가 곧 도착지라 0입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "인접 리스트를 만들고, 거리 배열과 최소 힙으로 다익스트라를 돌려 n−1번의 거리를 돌려줍니다.",
      ),
      keyIdea: markdown(
        "가중치가 모두 양수일 때, 힙에서 처음 꺼낸 순간의 거리가 그 정점의 최단 거리입니다.",
      ),
      timeComplexity: "O((V + E) log V)",
      spaceComplexity: "O(V + E)",
      complexityNote: "간선마다 힙에 최대 한 번 넣고, 넣고 빼는 데 log V가 듭니다.",
      pitfalls: [
        "BFS로 간선 수가 가장 적은 길을 답으로 냅니다.",
        "낡은 힙 항목을 건너뛰지 않아 같은 정점을 여러 번 처리합니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(n, roads) {\n  // 다익스트라: 지금까지 가장 가까운 공방부터 꺼내 이웃 거리를 줄인다. 꺼낼 때는 이진 힙을 쓴다.\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, time] of roads) {\n    adj[a].push([b, time]);\n    adj[b].push([a, time]);\n  }\n  const dist = new Array(n).fill(Infinity);\n  dist[0] = 0;\n  const heap = [[0, 0]];\n  const push = (item) => {\n    heap.push(item);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p][0] <= heap[i][0]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        const l = i * 2 + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;\n        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  while (heap.length) {\n    const [d, u] = pop();\n    if (d > dist[u]) continue;\n    for (const [v, time] of adj[u]) {\n      if (d + time < dist[v]) {\n        dist[v] = d + time;\n        push([dist[v], v]);\n      }\n    }\n  }\n  return dist[n - 1] === Infinity ? -1 : dist[n - 1];\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(n, roads) {\n  // 다이얼 알고리즘: 시간이 1,000 이하의 정수라 거리별 통(bucket)을 1,001칸 원형으로 돌린다.\n  const W = 1001;\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, w] of roads) { adj[a].push(b, w); adj[b].push(a, w); }\n  const dist = new Array(n).fill(Infinity);\n  const buckets = Array.from({ length: W }, () => []);\n  dist[0] = 0;\n  buckets[0].push(0);\n  let pending = 1;\n  for (let d = 0; pending > 0; d++) {\n    const bucket = buckets[d % W];\n    while (bucket.length) {\n      const u = bucket.pop();\n      pending--;\n      if (dist[u] !== d) continue;\n      const list = adj[u];\n      for (let i = 0; i < list.length; i += 2) {\n        const v = list[i], nd = d + list[i + 1];\n        if (nd < dist[v]) { dist[v] = nd; buckets[nd % W].push(v); pending++; }\n      }\n    }\n  }\n  return dist[n - 1] === Infinity ? -1 : dist[n - 1];\n}\n",
  },
  {
    slug: "course-chain",
    title: "공정 단계 수",
    level: 3,
    publishedAt: "2026-11-21T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그래프", "위상 정렬", "DP"],
    summary:
      "먼저 끝내야 하는 공정 규칙이 있을 때 모든 공정을 끝내는 데 필요한 단계 수를 구합니다.",
    statement: markdown(
      '직물 하나를 만드는 공정이 n개(0번부터 n−1번) 있습니다. 규칙 `[a, b]`는 "a를 끝낸 **다음 단계부터** b를 할 수 있다"는 뜻입니다. 한 단계에는 규칙만 지키면 공정을 몇 개든 동시에 할 수 있습니다.\n\n모든 공정을 끝내는 데 필요한 **최소 단계 수**를 돌려주는 solution 함수를 완성하세요. 규칙이 순환해 끝낼 수 없으면 −1입니다.\n\n### 입력\n\n- `n`: 공정 수 (1 이상 3,000 이하)\n- `rules`: `[a, b]` 배열 (0개 이상 6,000개 이하). 같은 규칙이 여러 번 나올 수 있습니다.\n\n### 출력\n\n필요한 단계 수, 순환이 있으면 −1\n\n### 예\n\n`n = 4`, 규칙 0→1, 1→2, 0→3: 1단계 {0}, 2단계 {1, 3}, 3단계 {2} → 3',
    ),
    starterCode: starter("n, rules", "n"),
    examples: [
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [0, 3],
          ],
        ],
        3,
      ),
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
            [2, 0],
          ],
        ],
        -1,
      ),
    ],
    hiddenTests: [
      c([1, []], 1),
      c([5, []], 1),
      c(
        [
          2,
          [
            [0, 1],
            [0, 1],
          ],
        ],
        2,
      ),
      c(
        [
          6,
          [
            [0, 2],
            [1, 2],
            [2, 3],
            [3, 4],
            [1, 5],
          ],
        ],
        4,
      ),
      c([3, [[1, 1]]], -1),
      c(
        [
          7,
          [
            [0, 1],
            [1, 2],
            [3, 4],
            [4, 5],
            [5, 6],
            [2, 6],
          ],
        ],
        4,
      ),
      c([bigInputs.chainN, bigInputs.chainEdges], 2000),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "공정을 정점, 규칙을 방향 간선으로 보면 **방향 그래프에서 가장 긴 경로(정점 수)**를 구하는 문제입니다. 순환이 있으면 끝낼 수 없습니다.",
        ),
      },
      {
        title: "위상 정렬",
        body: markdown(
          "들어오는 간선(선행 공정)이 없는 공정부터 큐에 넣고, 꺼낼 때마다 뒤 공정의 '남은 선행 공정 수'를 1 줄입니다. 0이 되면 큐에 넣습니다.",
        ),
      },
      {
        title: "단계 수 넘기기",
        body: markdown(
          "꺼낸 공정 u의 단계가 $s_u$이면 뒤 공정 v는 적어도 $s_u + 1$단계입니다.\n\n$$s_v = \\max(s_v,\\ s_u + 1)$$",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(n, rules) {\n  // 위상 정렬 순서로 공정을 꺼내며 '이 공정까지 필요한 단계 수'를 다음 공정에 넘긴다.\n  // 끝까지 꺼내지 못한 공정이 있으면 순환이 있는 것이다.\n  const indegree = new Array(n).fill(0);\n  const next = Array.from({ length: n }, () => []);\n  for (const [before, after] of rules) {\n    next[before].push(after);\n    indegree[after]++;\n  }\n  const stage = new Array(n).fill(1);\n  const queue = [];\n  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i);\n  let processed = 0;\n  let longest = 0;\n  for (let head = 0; head < queue.length; head++) {\n    const u = queue[head];\n    processed++;\n    longest = Math.max(longest, stage[u]);\n    for (const v of next[u]) {\n      stage[v] = Math.max(stage[v], stage[u] + 1);\n      indegree[v]--;\n      if (indegree[v] === 0) queue.push(v);\n    }\n  }\n  return processed === n ? longest : -1;\n}\n```\n\n시간·공간 모두 $O(V + E)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 큐에서 꺼낸 공정 수가 n보다 적으면 순환이 있습니다(자기 자신을 가리키는 규칙도 순환).\n- 같은 규칙이 두 번 나오면 선행 공정 수도 두 번 세고 두 번 줄이므로 그대로 맞습니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "칸 알고리즘(Kahn)으로 위상 정렬을 하며, 각 공정의 단계를 '선행 공정 단계 + 1'의 최댓값으로 전달합니다. 마지막에 가장 큰 단계를 돌려줍니다.",
      ),
      keyIdea: markdown(
        "위상 순서로 처리하면 공정을 꺼낼 때 모든 선행 공정의 단계가 이미 확정되어 있습니다.",
      ),
      timeComplexity: "O(V + E)",
      spaceComplexity: "O(V + E)",
      complexityNote: "정점과 간선을 한 번씩만 처리합니다.",
      pitfalls: [
        "순환을 확인하지 않아 일부 공정만 처리한 단계 수를 돌려줍니다.",
        "단계를 꺼낸 순서(큐 위치)로 계산해 동시에 할 수 있는 공정을 따로 셉니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(n, rules) {\n  // 위상 정렬 순서로 공정을 꺼내며 '이 공정까지 필요한 단계 수'를 다음 공정에 넘긴다.\n  // 끝까지 꺼내지 못한 공정이 있으면 순환이 있는 것이다.\n  const indegree = new Array(n).fill(0);\n  const next = Array.from({ length: n }, () => []);\n  for (const [before, after] of rules) {\n    next[before].push(after);\n    indegree[after]++;\n  }\n  const stage = new Array(n).fill(1);\n  const queue = [];\n  for (let i = 0; i < n; i++) if (indegree[i] === 0) queue.push(i);\n  let processed = 0;\n  let longest = 0;\n  for (let head = 0; head < queue.length; head++) {\n    const u = queue[head];\n    processed++;\n    longest = Math.max(longest, stage[u]);\n    for (const v of next[u]) {\n      stage[v] = Math.max(stage[v], stage[u] + 1);\n      indegree[v]--;\n      if (indegree[v] === 0) queue.push(v);\n    }\n  }\n  return processed === n ? longest : -1;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(n, rules) {\n  const indeg = Array(n).fill(0);\n  const next = Array.from({ length: n }, () => []);\n  for (const [a, b] of rules) { next[a].push(b); indeg[b]++; }\n  const level = Array(n).fill(1);\n  const queue = [];\n  for (let i = 0; i < n; i++) if (indeg[i] === 0) queue.push(i);\n  let seen = 0;\n  for (let h = 0; h < queue.length; h++) {\n    const u = queue[h];\n    seen++;\n    for (const v of next[u]) {\n      level[v] = Math.max(level[v], level[u] + 1);\n      if (--indeg[v] === 0) queue.push(v);\n    }\n  }\n  return seen === n ? Math.max(0, ...level) : -1;\n}\n",
  },
  {
    slug: "prefix-catalog",
    title: "이름표 앞부분 찾기",
    level: 3,
    publishedAt: "2026-11-21T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["트라이", "문자열"],
    summary: "실 이름 목록에서 질문한 앞부분으로 시작하는 이름이 몇 개인지 빠르게 셉니다.",
    statement: markdown(
      "실 창고의 이름 목록 `words`가 있습니다. 질문 `queries`의 각 문자열마다, 그 문자열로 **시작하는** 이름이 몇 개인지 차례대로 담은 배열을 돌려주는 solution 함수를 완성하세요. 같은 이름이 여러 번 있으면 따로 셉니다.\n\n### 입력\n\n- `words`: 영어 소문자·숫자 문자열 배열 (0개 이상 2,000개 이하, 각 0자 이상 20자 이하)\n- `queries`: 문자열 배열 (1개 이상 30개 이하, 각 0자 이상 20자 이하). 빈 문자열은 모든 이름의 앞부분입니다.\n\n### 출력\n\n질문마다의 개수를 담은 배열\n\n### 예\n\n| 질문 | silk · silver · sink · wool 가운데 | 개수 |\n| --- | --- | ---: |\n| `si` | silk, silver, sink | 3 |\n| `sil` | silk, silver | 2 |\n| `x` | 없음 | 0 |",
    ),
    starterCode: starter("words, queries", "[]"),
    examples: [
      c(
        [
          ["silk", "silver", "sink", "wool"],
          ["si", "sil", "w", "x"],
        ],
        [3, 2, 1, 0],
      ),
      c(
        [
          ["loom", "loom"],
          ["loom", ""],
        ],
        [2, 2],
      ),
    ],
    hiddenTests: [
      c([[], ["a"]], [0]),
      c([["a"], ["a", "ab", ""]], [1, 0, 1]),
      c(
        [
          ["abc", "abd", "ab", "b"],
          ["ab", "abc", "abcd", "b", "c"],
        ],
        [3, 1, 0, 1, 0],
      ),
      c([["", "a"], [""]], [2]),
      c(
        [
          ["spin", "spindle", "spine", "spun"],
          ["spin", "spi", "spu", "spindles"],
        ],
        [3, 3, 1, 0],
      ),
      c(
        [
          bigInputs.catalogWords,
          ["silk", "silk1", "silka", "silk1lo", "silkzz", "loom", "silkalo"],
        ],
        [2000, 600, 40, 40, 0, 0, 20],
      ),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "질문마다 모든 이름을 훑으면 $O(Q \\cdot N \\cdot L)$입니다. 이름을 미리 정리해 두면 질문 하나를 질문 길이만큼만 보고 답할 수 있습니다.",
        ),
      },
      {
        title: "트라이 만들기",
        body: markdown(
          "트라이는 글자마다 한 칸씩 내려가는 나무입니다. 이름을 넣으며 지나간 노드마다 `count`를 1 늘리면, 노드의 count가 곧 '그 앞부분으로 시작하는 이름 수'입니다.",
        ),
      },
      {
        title: "질문에 답하기",
        body: markdown(
          "질문의 글자를 따라 내려가다 길이 끊기면 0, 끝까지 가면 그 노드의 count가 답입니다. 빈 질문은 뿌리 노드의 count(전체 이름 수)입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(words, queries) {\n  // 트라이: 단어를 글자마다 한 칸씩 내려가며 넣고, 지나간 노드마다 '이 접두사를 가진 단어 수'를 1 늘린다.\n  const root = { count: 0, next: new Map() };\n  for (const word of words) {\n    let node = root;\n    node.count++;\n    for (const ch of word) {\n      if (!node.next.has(ch)) node.next.set(ch, { count: 0, next: new Map() });\n      node = node.next.get(ch);\n      node.count++;\n    }\n  }\n  return queries.map((query) => {\n    let node = root;\n    for (const ch of query) {\n      node = node.next.get(ch);\n      if (!node) return 0;\n    }\n    return node.count;\n  });\n}\n```\n\n만들기 $O(\\sum L)$, 질문 하나 $O(|q|)$이고 공간은 $O(\\sum L)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 뿌리 노드에도 count를 세어야 빈 질문에 답합니다.\n- 질문이 이름보다 길면(예: `abcd`) 중간에 길이 끊겨 0입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "모든 이름을 트라이에 넣으며 경로의 노드마다 개수를 늘리고, 질문마다 트라이를 따라 내려가 마지막 노드의 개수를 읽습니다.",
      ),
      keyIdea: markdown(
        "'앞부분이 같다' = '트라이에서 같은 노드를 지난다'. 노드에 지나간 횟수를 저장하면 질문을 길이만큼에 답합니다.",
      ),
      timeComplexity: "O(ΣL + Σ|q|)",
      spaceComplexity: "O(ΣL)",
      complexityNote: "이름 글자 수의 합만큼 노드를 만들고, 질문은 글자 수만큼만 내려갑니다.",
      pitfalls: [
        "단어 끝 노드에만 개수를 저장해 앞부분 질문에 0을 돌려줍니다.",
        "빈 질문을 따로 처리하지 않아 뿌리의 개수를 잃습니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(words, queries) {\n  // 트라이: 단어를 글자마다 한 칸씩 내려가며 넣고, 지나간 노드마다 '이 접두사를 가진 단어 수'를 1 늘린다.\n  const root = { count: 0, next: new Map() };\n  for (const word of words) {\n    let node = root;\n    node.count++;\n    for (const ch of word) {\n      if (!node.next.has(ch)) node.next.set(ch, { count: 0, next: new Map() });\n      node = node.next.get(ch);\n      node.count++;\n    }\n  }\n  return queries.map((query) => {\n    let node = root;\n    for (const ch of query) {\n      node = node.next.get(ch);\n      if (!node) return 0;\n    }\n    return node.count;\n  });\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(words, queries) {\n  return queries.map((q) => words.filter((w) => w.startsWith(q)).length);\n}\n",
  },
  {
    slug: "two-color-run",
    title: "몇 가지 색만 쓴 가장 긴 띠",
    level: 3,
    publishedAt: "2026-11-21T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["슬라이딩 윈도", "해시", "문자열"],
    summary: "색이 k가지 이하인 연속 구간 가운데 가장 긴 것의 길이를 구합니다.",
    statement: markdown(
      '직물 띠의 색을 문자열로 적었습니다(글자 하나가 색 하나). 연속한 구간 가운데 **서로 다른 색이 k가지 이하**인 가장 긴 구간의 길이를 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `pattern`: 영어 소문자 문자열 (0자 이상 30,000자 이하)\n- `k`: 쓸 수 있는 색 수 (0 이상 26 이하)\n\n### 출력\n\n가장 긴 구간의 길이 (k = 0이면 0)\n\n### 예\n\n`"aabcbbd"`, k = 2 → `"bcbb"`(색 b·c)가 길이 4로 가장 깁니다.',
    ),
    starterCode: starter("pattern, k", "0"),
    examples: [c(["aabcbbd", 2], 4), c(["abc", 1], 1)],
    hiddenTests: [
      c(["", 2], 0),
      c(["a", 0], 0),
      c(["a", 1], 1),
      c(["aaaa", 1], 4),
      c(["abaccc", 2], 4),
      c(["abcabcabc", 3], 9),
      c(["abcdeedcba", 2], 4),
      c([bigInputs.runLong, 2], 14),
      c([bigInputs.runLong, 3], 23),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "구간의 '색 종류 수'는 구간을 넓히면 줄지 않고, 좁히면 늘지 않습니다. 이 단조성 덕분에 창을 한 방향으로만 움직여도 됩니다.",
        ),
      },
      {
        title: "창 안의 색 세기",
        body: markdown(
          "Map에 색별 개수를 둡니다. 오른쪽 글자를 넣을 때 1 늘리고, 왼쪽 글자를 뺄 때 1 줄이며 0이 되면 지웁니다. Map의 크기가 곧 색 종류 수입니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown(
          "`aabcbbd`, k=2: `aab`에서 c가 들어오면 3가지라 왼쪽 `a a`를 빼고 `bc`부터 다시 늘려 `bcbb`(4)까지 갑니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(pattern, k) {\n  // 창 안 색깔별 개수를 세며 오른쪽을 늘리고, 색이 k가지를 넘으면 왼쪽을 줄인다.\n  const count = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < pattern.length; right++) {\n    const color = pattern[right];\n    count.set(color, (count.get(color) ?? 0) + 1);\n    while (count.size > k) {\n      const out = pattern[left];\n      count.set(out, count.get(out) - 1);\n      if (count.get(out) === 0) count.delete(out);\n      left++;\n    }\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n```\n\n시간 $O(n)$, 공간 $O(\\min(n, 26))$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 개수가 0이 된 색을 Map에서 지우지 않으면 크기가 줄지 않습니다.\n- k = 0이면 어떤 글자도 넣을 수 없어 0입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "슬라이딩 윈도로 [left, right] 안 색별 개수를 Map에 유지합니다. 색 종류가 k를 넘으면 left를 늘려 줄이고, 매번 창 길이의 최댓값을 기록합니다.",
      ),
      keyIdea: markdown(
        "가변 창의 조건(색 ≤ k)이 단조이므로 right마다 가장 왼쪽의 가능한 left는 앞으로만 움직입니다.",
      ),
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      complexityNote:
        "알파벳 26자라 Map 크기는 최대 26(상수)입니다. 두 포인터는 각각 n번까지만 움직입니다.",
      pitfalls: [
        "개수가 0인 색을 지우지 않아 종류 수가 계속 큽니다.",
        "모든 시작점에서 다시 세어 O(n²)으로 느려집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(pattern, k) {\n  // 창 안 색깔별 개수를 세며 오른쪽을 늘리고, 색이 k가지를 넘으면 왼쪽을 줄인다.\n  const count = new Map();\n  let left = 0;\n  let best = 0;\n  for (let right = 0; right < pattern.length; right++) {\n    const color = pattern[right];\n    count.set(color, (count.get(color) ?? 0) + 1);\n    while (count.size > k) {\n      const out = pattern[left];\n      count.set(out, count.get(out) - 1);\n      if (count.get(out) === 0) count.delete(out);\n      left++;\n    }\n    best = Math.max(best, right - left + 1);\n  }\n  return best;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(pattern, k) {\n  let best = 0;\n  for (let i = 0; i < pattern.length; i++) {\n    const seen = new Set();\n    let j = i;\n    while (j < pattern.length) {\n      seen.add(pattern[j]);\n      if (seen.size > k) break;\n      j++;\n    }\n    best = Math.max(best, j - i);\n    if (j === pattern.length) break;\n  }\n  return best;\n}\n",
  },
];
