import { markdown } from "@unravel/domain";
import { bigInputs } from "./big-inputs";
import { codeBlock, doc, h, p, t, ul } from "./markdown";
import { c, editorial, type SeedProblem, starter, step } from "./shared";

// Lv.2 초급
// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, level-2.test.ts가 참고 풀이·모범 답안·해설 코드로 모두 다시 확인한다.

const majorityAnswer =
  "function solution(colors) {\n  // Map은 넣은 순서를 지키므로, 처음 나온 순서대로 횟수를 비교할 수 있다.\n  const counts = new Map();\n  for (const color of colors) counts.set(color, (counts.get(color) ?? 0) + 1);\n  let best = null;\n  let bestCount = 0;\n  for (const [color, count] of counts) {\n    // 횟수가 '더 많을 때만' 바꾸면 동률에서는 먼저 나온 색이 남는다.\n    if (count > bestCount) {\n      best = color;\n      bestCount = count;\n    }\n  }\n  return best;\n}";
const undoAnswer =
  "function solution(commands) {\n  const stack = [];\n  for (const command of commands) {\n    if (command === 'undo') {\n      // 비어 있으면 되돌릴 바늘땀이 없으므로 무시한다.\n      if (stack.length > 0) stack.pop();\n    } else {\n      // 'stitch 색'에서 색 이름만 떼어 쌓는다.\n      stack.push(command.slice('stitch '.length));\n    }\n  }\n  return stack;\n}";
const bobbinAnswer =
  "function solution(amounts, k) {\n  // 배열 + 앞 인덱스(head)로 큐를 만든다. shift()는 원소를 모두 당겨 느리다.\n  const queue = amounts.map((_, i) => i);\n  const left = [...amounts];\n  const order = [];\n  let head = 0;\n  while (head < queue.length) {\n    const id = queue[head++];\n    left[id] -= k;\n    if (left[id] <= 0) order.push(id);\n    else queue.push(id); // 다 못 감았으면 맨 뒤로 간다.\n  }\n  return order;\n}";
const pairAnswer =
  "function solution(lengths, target) {\n  let left = 0;\n  let right = lengths.length - 1;\n  while (left < right) {\n    const sum = lengths[left] + lengths[right];\n    if (sum === target) return [left, right];\n    // 합이 작으면 더 큰 왼쪽 값이, 크면 더 작은 오른쪽 값이 필요하다.\n    if (sum < target) left++;\n    else right--;\n  }\n  return [-1, -1];\n}";
const lowerAnswer =
  "function solution(lengths, k) {\n  // [lo, hi) 안에 답이 있다. hi = 길이이면 '없음'도 답 후보에 들어간다.\n  let lo = 0;\n  let hi = lengths.length;\n  while (lo < hi) {\n    const mid = (lo + hi) >> 1;\n    if (lengths[mid] >= k) hi = mid; // mid도 답일 수 있으니 남긴다.\n    else lo = mid + 1;\n  }\n  return lo;\n}";
const skeinAnswer =
  "function solution(sizes, n) {\n  let count = 0;\n  // 큰 타래부터 쓸 수 있는 만큼 한 번에 쓴다(나눗셈으로 몫을 구함).\n  for (let i = sizes.length - 1; i >= 0; i--) {\n    count += Math.floor(n / sizes[i]);\n    n %= sizes[i];\n  }\n  return count;\n}";
const majorityBig = Array.from({ length: 30_000 }, (_, i) => `k${i % 3}`);
const undoBig = [
  ...Array.from({ length: 50_000 }, () => "stitch x"),
  ...Array.from({ length: 49_999 }, () => "undo"),
];
const evenLengths = Array.from({ length: 100_000 }, (_, i) => i * 2);
const upTo = Array.from({ length: 100_000 }, (_, i) => i);

export const level2Problems: SeedProblem[] = [
  {
    slug: "color-majority",
    title: "가장 많이 쓴 색실",
    level: 2,
    publishedAt: "2026-11-14T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["해시"],
    summary: "작업 기록에서 가장 자주 나온 실 색을 찾습니다.",
    statement: doc(
      p(
        "자수 작가가 하루 동안 꺼내 쓴 실 색을 순서대로 적었습니다. 가장 자주 꺼낸 색을 알고 싶습니다.",
      ),
      p(
        "가장 많이 나온 색을 돌려주세요. 횟수가 같은 색이 여럿이면 ",
        t("기록에서 먼저 나온 색", "bold"),
        "을 돌려줍니다.",
      ),
      h(3, "입력"),
      ul([t("colors", "code"), ": 색 이름 배열 (0개 이상 100,000개 이하, 영어 소문자·숫자)"]),
      h(3, "출력"),
      p("가장 많이 나온 색 이름. 기록이 비어 있으면 null입니다."),
    ),
    starterCode: starter("colors", "''"),
    examples: [c([["red", "blue", "blue", "red", "green"]], "red"), c([["navy"]], "navy")],
    hiddenTests: [
      c([[]], null),
      c([["a", "b", "b"]], "b"),
      c([["x", "y", "z"]], "x"),
      c([["c", "a", "a", "c", "c"]], "c"),
      c([["mint", "plum", "plum", "mint"]], "mint"),
      c([majorityBig], "k0"),
      c([[...majorityBig, "k2"]], "k2"),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("횟수가 가장 큰 색을 고르되, 동률이면 '먼저 나온' 색입니다. 빈 기록이면 null입니다."),
      ),
      step(
        "작은 예로 따라가기",
        p("red·blue가 2번씩입니다. red가 기록의 첫 칸에 먼저 나왔으므로 red입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "Map으로 색마다 횟수를 셉니다. Map은 처음 넣은 순서를 기억하므로, 그 순서대로 보며 '더 클 때만' 바꾸면 동률 규칙이 저절로 지켜집니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(majorityAnswer),
        p("세기 O(n), 고르기 O(k)로 전체 O(n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [">= 로 비교하면 동률에서 나중에 나온 색으로 바뀝니다."],
          ["일반 객체는 '10' 같은 숫자 모양 키를 앞으로 정렬해 넣은 순서가 깨질 수 있습니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "한 번 훑으며 색별 횟수를 해시(Map)에 모으고, 처음 나온 순서대로 다시 보며 최댓값을 고릅니다.",
        ),
      ],
      keyIdea: [
        p(
          "'먼저 나온 색 우선'은 첫 등장 순서로 훑으며 엄격히 클 때만(>) 바꾸는 것으로 해결됩니다.",
        ),
      ],
      time: "O(n)",
      space: "O(k)",
      complexityNote: "n은 기록 수, k는 서로 다른 색 수입니다. 정렬이 필요 없습니다.",
      pitfalls: [
        "동률에서 >= 로 비교해 마지막 색을 돌려줍니다.",
        "빈 배열에서 undefined를 돌려줍니다. 문제는 null을 요구합니다.",
        "숫자 모양 색 이름을 일반 객체 키로 쓰면 키 순서가 바뀝니다.",
      ],
      javascript: `${majorityAnswer}\n`,
    }),
    referenceSolution:
      "function solution(colors) {\n  const count = new Map();\n  let best = null, bestCount = 0;\n  const first = new Map();\n  colors.forEach((c, i) => { count.set(c, (count.get(c) || 0) + 1); if (!first.has(c)) first.set(c, i); });\n  for (const [c, n] of count) if (n > bestCount || (n === bestCount && first.get(c) < first.get(best))) { best = c; bestCount = n; }\n  return best;\n}\n",
  },
  {
    slug: "undo-stitches",
    title: "바늘땀 되돌리기",
    level: 2,
    publishedAt: "2026-11-15T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["스택", "구현"],
    summary: "바느질 명령과 되돌리기 명령을 처리한 뒤 남은 바늘땀을 구합니다.",
    statement: doc(
      p("자동 재봉틀은 명령을 하나씩 받습니다."),
      ul(
        [t("stitch 색", "code"), ": 그 색으로 바늘땀 하나를 뜹니다(예: 'stitch red')."],
        [
          t("undo", "code"),
          ": 가장 최근에 뜬 바늘땀 하나를 풉니다. 풀 바늘땀이 없으면 아무 일도 하지 않습니다.",
        ],
      ),
      p("모든 명령을 처리한 뒤 남은 바늘땀의 색을 뜬 순서대로 담은 배열을 돌려주세요."),
      h(3, "입력"),
      ul([t("commands", "code"), ": 명령 문자열 배열 (0개 이상 100,000개 이하)"]),
      h(3, "출력"),
      p("남은 바늘땀 색 배열. 남은 것이 없으면 빈 배열입니다."),
    ),
    starterCode: starter("commands", "null"),
    examples: [
      c([["stitch red", "stitch blue", "undo", "stitch gold"]], ["red", "gold"]),
      c([["undo", "stitch navy"]], ["navy"]),
    ],
    hiddenTests: [
      c([[]], []),
      c([["undo", "undo"]], []),
      c([["stitch a", "undo", "undo", "stitch b"]], ["b"]),
      c([["stitch a", "stitch b", "stitch c"]], ["a", "b", "c"]),
      c([["stitch a", "stitch b", "undo", "undo", "undo"]], []),
      c([undoBig], ["x"]),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "되돌리기는 '가장 최근' 바늘땀만 풉니다. 나중에 들어온 것이 먼저 나가는 스택 구조입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p("red, blue를 뜬 뒤 undo로 blue를 풀고 gold를 뜨면 [red, gold]가 남습니다."),
      ),
      step(
        "코드와 복잡도",
        codeBlock(undoAnswer),
        p("명령마다 push 또는 pop 한 번이므로 O(n), 스택에 최대 n개가 쌓입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "빈 스택에서 undo가 오면 무시합니다. pop()은 빈 배열에서 undefined를 돌려줄 뿐 오류는 나지 않지만, 조건을 분명히 적는 편이 읽기 쉽습니다.",
          ],
          ["splice(0, …)처럼 앞에서 빼면 가장 오래된 바늘땀이 풀립니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "명령을 순서대로 보며 stitch면 스택에 넣고 undo면 스택에서 하나 뺍니다. 끝난 뒤 스택이 곧 답입니다.",
        ),
      ],
      keyIdea: [
        p(
          "'가장 최근 것을 되돌린다'는 스택(LIFO)의 정의 그대로입니다. 배열의 push·pop이 둘 다 O(1)입니다.",
        ),
      ],
      time: "O(n)",
      space: "O(n)",
      complexityNote: "명령마다 상수 시간 연산 한 번, 스택에는 최대 n개의 색이 쌓입니다.",
      pitfalls: [
        "빈 상태의 undo를 처리하지 않아 다음 명령이 꼬인다고 착각해 복잡한 예외 처리를 넣습니다.",
        "'stitch ' 뒤 색 이름을 split(' ')[1]로 떼면 색 이름 자체에 공백이 있는 확장에서 깨집니다. 앞부분 길이만큼 잘라 냅니다.",
      ],
      javascript: `${undoAnswer}\n`,
    }),
    referenceSolution:
      "function solution(commands) {\n  const s = [];\n  for (const cmd of commands) { if (cmd === 'undo') s.pop(); else s.push(cmd.slice(7)); }\n  return s;\n}\n",
  },
  {
    slug: "bobbin-queue",
    title: "보빈 줄 세우기",
    level: 2,
    publishedAt: "2026-11-15T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["큐", "구현"],
    summary: "보빈이 줄을 서서 차례로 실을 감을 때 다 감기는 순서를 구합니다.",
    statement: doc(
      p(
        "보빈(실을 감는 작은 통) n개가 0번부터 차례로 줄을 섰습니다. i번 보빈은 실을 ",
        t("amounts[i]", "code"),
        "만큼 감아야 다 찹니다.",
      ),
      p(
        "감개 앞에 선 보빈은 한 번에 실을 k만큼 감습니다. 그것으로 다 차면 줄에서 빠지고, 아직 덜 찼으면 줄의 맨 뒤로 갑니다.",
      ),
      p("보빈이 다 차서 빠지는 순서대로 번호를 담은 배열을 돌려주세요."),
      h(3, "입력"),
      ul(
        [
          t("amounts", "code"),
          ": 보빈마다 감아야 할 양 (0개 이상 100개 이하, 각 1 이상 10,000 이하)",
        ],
        [t("k", "code"), ": 한 번에 감는 양 (1 이상 10,000 이하)"],
      ),
      h(3, "출력"),
      p("다 찬 순서대로 보빈 번호를 담은 배열"),
    ),
    starterCode: starter("amounts, k", "amounts.map((_, i) => i)"),
    examples: [c([[5, 2, 7], 3], [1, 0, 2]), c([[1, 1, 1], 5], [0, 1, 2])],
    hiddenTests: [
      c([[], 3], []),
      c([[10], 1], [0]),
      c([[4, 4, 4], 2], [0, 1, 2]),
      c([[6, 1, 3], 3], [1, 2, 0]),
      c([[7, 3, 5, 1], 2], [3, 1, 2, 0]),
      c([Array.from({ length: 100 }, () => 10_000), 1], upTo.slice(0, 100)),
      c(
        [Array.from({ length: 100 }, (_, i) => 100 - i), 50],
        [
          ...Array.from({ length: 50 }, (_, i) => i + 50),
          ...Array.from({ length: 50 }, (_, i) => i),
        ],
      ),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "앞에서 하나 꺼내 처리하고, 덜 끝났으면 맨 뒤에 다시 넣는 '선입선출' 큐 시뮬레이션입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[5, 2, 7], k = 3: 0번(5→2) 뒤로, 1번(2→끝) 빠짐, 2번(7→4) 뒤로, 0번(2→끝), 2번(4→1) 뒤로, 2번(1→끝). 순서는 [1, 0, 2]입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(bobbinAnswer),
        p("보빈 i는 ⌈amounts[i] / k⌉번 줄 앞에 섭니다. 전체 횟수를 T라 하면 O(n + T)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["남은 양이 정확히 0이 되면 다 찬 것입니다(< 0이 아니라 <= 0)."],
          ["shift()는 배열 앞을 지울 때마다 나머지를 당겨 큰 입력에서 느려질 수 있습니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "문장 그대로 큐를 만들어 흉내 냅니다. 큐에는 보빈 번호를, 따로 둔 배열에는 남은 양을 적습니다.",
        ),
      ],
      keyIdea: [
        p(
          "'맨 앞에서 꺼내 맨 뒤로'는 큐입니다. 배열과 앞 인덱스(head)만으로 O(1) 꺼내기를 만들 수 있습니다.",
        ),
      ],
      time: "O(n + T)",
      space: "O(n + T)",
      complexityNote:
        "T = Σ⌈amounts[i] / k⌉는 감개 앞에 서는 전체 횟수입니다. head 방식은 지나간 칸을 지우지 않아 큐 배열이 T칸까지 늘어납니다.",
      pitfalls: [
        "남은 양이 0일 때 다시 줄 뒤로 보냅니다.",
        "남은 양을 amounts에 직접 덮어써 원래 입력을 망가뜨립니다(다시 쓰면 틀림).",
        "큰 입력에서 shift()를 반복해 느려집니다.",
      ],
      javascript: `${bobbinAnswer}\n`,
    }),
    referenceSolution:
      "function solution(amounts, k) {\n  const q = amounts.map((a, i) => [i, a]);\n  const out = [];\n  for (let h = 0; h < q.length; h++) {\n    const [i, a] = q[h];\n    if (a <= k) out.push(i); else q.push([i, a - k]);\n  }\n  return out;\n}\n",
  },
  {
    slug: "sorted-pair-sum",
    title: "두 가닥으로 길이 맞추기",
    level: 2,
    publishedAt: "2026-11-15T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["투 포인터", "배열"],
    summary: "정렬된 실 길이에서 합이 목표 길이가 되는 두 가닥을 찾습니다.",
    statement: doc(
      p(
        "길이가 모두 다른 실이 짧은 것부터 차례로 놓여 있습니다. 두 가닥을 이어 정확히 target 길이를 만들려고 합니다.",
      ),
      p(
        "합이 target인 두 위치 [i, j](i < j)를 돌려주세요. 그런 쌍이 여럿이면 ",
        t("i가 가장 작은 쌍", "bold"),
        "을 돌려줍니다(길이가 모두 달라 i가 정해지면 j도 하나뿐입니다).",
      ),
      h(3, "입력"),
      ul(
        [
          t("lengths", "code"),
          ": 오름차순으로 정렬된 서로 다른 정수 배열 (0개 이상 100,000개 이하, 각 −10억 이상 10억 이하)",
        ],
        [t("target", "code"), ": 목표 길이 (−20억 이상 20억 이하)"],
      ),
      h(3, "출력"),
      p("[i, j]. 같은 실을 두 번 쓸 수 없고, 쌍이 없으면 [-1, -1]입니다."),
    ),
    starterCode: starter("lengths, target", "[0, 0]"),
    examples: [c([[1, 3, 4, 6, 9], 10], [0, 4]), c([[2, 5, 8], 4], [-1, -1])],
    hiddenTests: [
      c([[], 5], [-1, -1]),
      c([[7], 14], [-1, -1]),
      c([[1, 2], 3], [0, 1]),
      c([[1, 2, 3, 4, 5, 6], 7], [0, 5]),
      c([[1, 2, 3, 4, 5, 6], 11], [4, 5]),
      c([[1, 2, 3, 4, 5, 6], 12], [-1, -1]),
      c([[-5, -1, 0, 3, 8], 3], [0, 4]),
      c([upTo, 199_997], [99_998, 99_999]),
      c([upTo, 1], [0, 1]),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("배열이 정렬되어 있다는 점이 핵심 단서입니다. 같은 실을 두 번 쓸 수 없으니 i < j입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "왼쪽 끝(가장 짧은 실)과 오른쪽 끝(가장 긴 실)에서 시작합니다. 합이 작으면 왼쪽을 한 칸 오른쪽으로, 크면 오른쪽을 한 칸 왼쪽으로 옮깁니다.",
        ),
      ),
      step(
        "왜 i가 가장 작은 쌍인가",
        p(
          "왼쪽 포인터는 '지금 남은 가장 긴 실과 이어도 모자랄 때'만 움직입니다. 그 실은 남은 어떤 실과도 target을 만들 수 없으므로 버려도 됩니다. 그래서 처음 만나는 쌍의 i가 가장 작습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(pairAnswer),
        p("포인터가 모두 n번 이하 움직이므로 O(n), 추가 공간 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["원소가 0개나 1개면 반복문이 돌지 않고 [-1, -1]입니다."],
          ["left <= right로 두면 같은 실을 두 번 씁니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "모든 쌍을 보면 O(n²)이라 10만 개에서 너무 느립니다. 정렬되어 있으므로 양 끝 두 포인터로 후보를 줄여 갑니다.",
        ),
      ],
      keyIdea: [
        p(
          "합이 target보다 작으면 왼쪽 실은 어떤 짝과도 답이 될 수 없고, 크면 오른쪽 실이 그렇습니다. 매번 후보 하나를 확실히 버릴 수 있습니다.",
        ),
      ],
      time: "O(n)",
      space: "O(1)",
      complexityNote:
        "두 포인터가 합쳐서 n번 이하로 움직입니다. 해시로도 O(n)이지만 O(n) 공간이 듭니다.",
      pitfalls: [
        "left <= right로 같은 실을 두 번 씁니다.",
        "해시 풀이에서 '먼저 본 값'을 짝으로 쓰면 j가 작은 쌍부터 찾게 되어 i가 가장 작은 쌍이 아닐 수 있습니다.",
        "이중 반복문으로 10만 개를 돌려 시간 초과가 납니다.",
      ],
      javascript: `${pairAnswer}\n`,
    }),
    referenceSolution:
      "function solution(lengths, target) {\n  const at = new Map(lengths.map((x, i) => [x, i]));\n  for (let i = 0; i < lengths.length; i++) {\n    const j = at.get(target - lengths[i]);\n    if (j !== undefined && j > i) return [i, j];\n  }\n  return [-1, -1];\n}\n",
  },
  {
    slug: "first-long-spool",
    title: "처음으로 충분히 긴 실패",
    level: 2,
    publishedAt: "2026-11-15T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["이분 탐색"],
    summary: "정렬된 실패 목록에서 길이가 k 이상인 첫 위치를 찾습니다.",
    statement: doc(
      p(
        "창고의 실패가 감긴 실 길이 순서(작은 것부터, 같은 길이 가능)로 진열되어 있습니다. 주문이 오면 길이가 k 이상인 실패 가운데 가장 앞에 있는 것을 꺼냅니다.",
      ),
      p("그 실패의 위치(0부터 셈)를 돌려주세요."),
      h(3, "입력"),
      ul(
        [
          t("lengths", "code"),
          ": 오름차순(같은 값 가능) 정수 배열 (0개 이상 100,000개 이하, 각 0 이상 10억 이하)",
        ],
        [t("k", "code"), ": 주문 길이 (−10억 이상 10억 이하)"],
      ),
      h(3, "출력"),
      p("lengths[i] ≥ k인 가장 작은 i. 그런 실패가 없으면 배열 길이를 돌려줍니다."),
    ),
    starterCode: starter("lengths, k", "-1"),
    examples: [c([[2, 4, 4, 7, 9], 4], 1), c([[1, 2, 3], 10], 3)],
    hiddenTests: [
      c([[], 5], 0),
      c([[5], 5], 0),
      c([[5], 6], 1),
      c([[5], 4], 0),
      c([[1, 1, 1, 1], 1], 0),
      c([[1, 1, 1, 1], 2], 4),
      c([[1, 3, 5, 7, 9, 11], 8], 4),
      c([evenLengths, 99_999], 50_000),
      c([evenLengths, 199_998], 99_999),
      c([evenLengths, 199_999], 100_000),
      c([evenLengths, -5], 0),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "정렬되어 있으니 'k 이상'인 칸은 어느 지점부터 끝까지 이어집니다. 그 경계를 찾는 문제입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p("[2, 4, 4, 7, 9], k = 4: 앞에서부터 F T T T T(4 이상인가)이므로 처음 T인 1이 답입니다."),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "가운데를 보고, k 이상이면 답은 가운데이거나 그 왼쪽, 아니면 오른쪽에 있습니다. 매번 범위가 절반으로 줄어듭니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(lowerAnswer),
        p("범위가 매번 절반이 되므로 O(log n), 추가 공간 O(1)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["답이 없을 때 배열 길이를 돌려주려면 hi를 길이로 시작합니다."],
          ["같은 값이 여러 개면 첫 위치여야 합니다. 찾자마자 멈추면 가운데 아무 위치나 나옵니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "앞에서부터 훑어도 답은 나오지만 O(n)입니다. 정렬 순서를 쓰면 '조건이 거짓 → 참으로 바뀌는 경계'를 이분 탐색으로 O(log n)에 찾습니다.",
        ),
      ],
      keyIdea: [
        p(
          "반열린 구간 [lo, hi)를 유지하고, 조건이 참이면 hi = mid, 거짓이면 lo = mid + 1. 끝나면 lo가 첫 참 위치입니다.",
        ),
      ],
      time: "O(log n)",
      space: "O(1)",
      complexityNote:
        "비교는 약 log₂(100,000) ≈ 17번입니다. 질문이 많아질수록 선형 탐색과 차이가 커집니다.",
      pitfalls: [
        "hi를 length − 1로 시작해 '없음'(배열 길이)을 돌려주지 못합니다.",
        "lengths[mid] === k에서 바로 멈춰 같은 값 가운데 첫 위치가 아닌 곳을 돌려줍니다.",
        "lo = mid로 두어 범위가 줄지 않고 무한 반복에 빠집니다.",
      ],
      javascript: `${lowerAnswer}\n`,
    }),
    referenceSolution:
      "function solution(lengths, k) {\n  let lo = -1, hi = lengths.length;\n  while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (lengths[m] >= k) hi = m; else lo = m; }\n  return hi;\n}\n",
  },
  {
    slug: "fewest-skeins",
    title: "가장 적은 타래",
    level: 2,
    publishedAt: "2026-11-16T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그리디", "수학"],
    summary: "배수 관계인 타래 길이로 정확한 길이를 가장 적은 타래로 채웁니다.",
    statement: doc(
      p(
        "실 가게는 정해진 길이의 타래만 팝니다. 타래 길이는 1부터 시작하고, ",
        t("각 길이는 바로 앞 길이의 배수", "bold"),
        "입니다(예: 1, 5, 10, 50).",
      ),
      p(
        "타래를 이어 정확히 n 길이를 만들 때 필요한 타래 수의 최솟값을 돌려주세요. 같은 길이의 타래는 몇 개든 살 수 있습니다.",
      ),
      h(3, "입력"),
      ul(
        [
          t("sizes", "code"),
          ": 오름차순 타래 길이 배열 (1개 이상 30개 이하, sizes[0] = 1, 뒤 값은 앞 값의 배수, 각 10억 이하)",
        ],
        [t("n", "code"), ": 만들 길이 (0 이상 10억 이하)"],
      ),
      h(3, "출력"),
      p("필요한 타래 수의 최솟값. n = 0이면 0입니다."),
    ),
    starterCode: starter("sizes, n", "n"),
    examples: [c([[1, 5, 10, 50], 68], 6), c([[1, 3, 9], 0], 0)],
    hiddenTests: [
      c([[1], 7], 7),
      c([[1, 2, 4, 8], 15], 4),
      c([[1, 2, 4, 8], 16], 2),
      c([[1, 10, 100], 999], 27),
      c([[1, 5, 25, 100], 1_000_000_000], 10_000_000),
      c([[1, 6, 12, 36], 35], 8),
      c([[1, 2], 1], 1),
      c([[1, 1_000_000_000], 999_999_999], 999_999_999),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "타래 길이가 서로 배수 관계라는 조건이 있습니다. 이 조건이 있어야 '큰 것부터 쓰기'가 언제나 최선입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "68 = 50 + 10 + 5 + 1 + 1 + 1로 6개입니다. 큰 타래를 덜 쓰면 그 자리를 작은 타래 여러 개가 채워야 해서 늘어납니다.",
        ),
      ),
      step(
        "왜 그리디가 맞는가",
        p(
          "작은 타래를 큰 타래 길이 이상 쓰고 있다면, 배수 관계 덕분에 그 묶음을 큰 타래 하나로 바꿀 수 있고 개수가 줄어듭니다. 그래서 최적해는 큰 것부터 최대한 쓴 모양입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(skeinAnswer),
        p("타래 종류 m개마다 나눗셈 한 번이므로 O(m)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["n이 10억이면 하나씩 빼는 반복은 너무 느립니다. 몫과 나머지로 한 번에 처리합니다."],
          ["배수 관계가 아니면(예: 1, 3, 4로 6) 그리디가 틀립니다. 그때는 DP가 필요합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p("큰 타래부터 쓸 수 있는 만큼(n ÷ 길이의 몫) 쓰고, 나머지를 다음 길이로 넘깁니다."),
      ],
      keyIdea: [
        p(
          "길이가 서로 배수이면 작은 타래 묶음을 언제나 큰 타래로 바꿀 수 있어, 큰 것부터 고르는 그리디가 최적입니다.",
        ),
      ],
      time: "O(m)",
      space: "O(1)",
      complexityNote:
        "m은 타래 종류 수(30 이하)입니다. n의 크기와 상관없이 나눗셈 m번이면 끝납니다.",
      pitfalls: [
        "1씩 빼는 반복으로 n = 10억에서 시간 초과가 납니다.",
        "배수 조건이 없는 일반 문제에도 그리디를 쓰면 틀린다는 점을 놓칩니다.",
      ],
      javascript: `${skeinAnswer}\n`,
    }),
    referenceSolution:
      "function solution(sizes, n) {\n  return sizes.reduceRight((acc, s) => { acc.count += Math.floor(acc.left / s); acc.left %= s; return acc; }, { count: 0, left: n }).count;\n}\n",
  },
  // 1.6.0: 처음부터 마크다운으로 쓴 문제(표·수식·코드 블록). 큰 입력은 big-inputs.ts.
  {
    slug: "thread-window",
    title: "목표 길이를 채우는 가장 짧은 구간",
    level: 2,
    publishedAt: "2026-11-20T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["슬라이딩 윈도", "투 포인터"],
    summary: "연속한 실 조각을 이어 길이 합이 목표 이상이 되는 가장 짧은 구간을 찾습니다.",
    statement: markdown(
      "실패에서 감아 둔 실 조각 길이가 순서대로 적혀 있습니다. **연속한** 조각 몇 개를 이어 붙여 길이 합이 `target` 이상이 되게 할 때, 이어 붙이는 조각 수의 최솟값을 돌려주는 solution 함수를 완성하세요. 어떻게 해도 안 되면 0을 돌려줍니다.\n\n### 입력\n\n- `lengths`: 양의 정수 배열 (1개 이상 20,000개 이하, 각 값 1 이상 1,000 이하)\n- `target`: 목표 길이 (1 이상 $10^9$ 이하)\n\n### 출력\n\n가장 짧은 구간의 조각 수, 없으면 0\n\n### 예\n\n`[2, 3, 1, 2, 4, 3]`, target = 7 → `[4, 3]`이 합 7로 가장 짧아 답은 2입니다.",
    ),
    starterCode: starter("lengths, target", "0"),
    examples: [c([[2, 3, 1, 2, 4, 3], 7], 2), c([[1, 1, 1], 5], 0)],
    hiddenTests: [
      c([[5], 5], 1),
      c([[5], 6], 0),
      c([[1, 2, 3, 4, 5], 15], 5),
      c([[10, 1, 1, 1, 10], 10], 1),
      c([[1, 4, 4], 4], 1),
      c([[2, 2, 2, 2], 7], 4),
      c([bigInputs.windowMany, 3000], 58),
      c([bigInputs.windowMany, 999999], 0),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "구간은 **연속**해야 하고, 모든 값이 **양수**입니다. 양수라는 점이 '창을 늘리면 합이 커지고 줄이면 작아진다'를 보장합니다.",
        ),
      },
      {
        title: "완전 탐색과 한계",
        body: markdown(
          "모든 시작점에서 오른쪽으로 더해 보면 $O(n^2)$입니다. n이 20,000이면 2억 번이라 느립니다.",
        ),
      },
      {
        title: "창 늘리고 줄이기",
        body: markdown(
          "오른쪽 끝을 하나씩 늘려 합을 키우고, 합이 목표 이상인 동안 왼쪽 끝을 줄여 가장 짧은 길이를 기록합니다. 두 끝 모두 앞으로만 가므로 전체 이동은 $2n$번입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(lengths, target) {\n  // 오른쪽 끝을 늘리며 합을 키우고, 목표 이상이 되면 왼쪽 끝을 줄여 가장 짧은 구간을 찾는다.\n  let best = 0;\n  let sum = 0;\n  let left = 0;\n  for (let right = 0; right < lengths.length; right++) {\n    sum += lengths[right];\n    while (sum >= target) {\n      const size = right - left + 1;\n      if (best === 0 || size < best) best = size;\n      sum -= lengths[left];\n      left++;\n    }\n  }\n  return best;\n}\n```\n\n시간 $O(n)$, 공간 $O(1)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 전체 합도 목표보다 작으면 0입니다.\n- 조각 하나만으로 목표 이상이면 답은 1입니다(`while`이 바로 줄여 줍니다).",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "투 포인터로 창 [left, right]를 유지합니다. right를 늘리며 합을 더하고, 합이 target 이상인 동안 left를 늘려 길이를 줄이며 최솟값을 갱신합니다.",
      ),
      keyIdea: markdown(
        "값이 모두 양수라서 창의 합은 left를 늘리면 줄고 right를 늘리면 커집니다. 그래서 한 방향으로만 움직여도 모든 후보를 봅니다.",
      ),
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      complexityNote: "left·right가 각각 n번까지만 움직입니다.",
      pitfalls: [
        "목표에 닿았을 때 한 번만 줄이고 while이 아닌 if를 써서 더 짧은 구간을 놓칩니다.",
        "답이 없을 때 Infinity를 그대로 돌려줍니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(lengths, target) {\n  // 오른쪽 끝을 늘리며 합을 키우고, 목표 이상이 되면 왼쪽 끝을 줄여 가장 짧은 구간을 찾는다.\n  let best = 0;\n  let sum = 0;\n  let left = 0;\n  for (let right = 0; right < lengths.length; right++) {\n    sum += lengths[right];\n    while (sum >= target) {\n      const size = right - left + 1;\n      if (best === 0 || size < best) best = size;\n      sum -= lengths[left];\n      left++;\n    }\n  }\n  return best;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(lengths, target) {\n  let best = Infinity, sum = 0, left = 0;\n  for (let right = 0; right < lengths.length; right++) {\n    sum += lengths[right];\n    while (sum >= target) {\n      best = Math.min(best, right - left + 1);\n      sum -= lengths[left++];\n    }\n  }\n  return best === Infinity ? 0 : best;\n}\n",
  },
  {
    slug: "patch-islands",
    title: "떨어진 천 조각 세기",
    level: 2,
    publishedAt: "2026-11-20T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["DFS", "BFS", "격자"],
    summary: "상하좌우로 이어진 천 칸을 한 조각으로 볼 때 조각이 몇 개인지 셉니다.",
    statement: markdown(
      "격자 도안에서 `#`은 천 칸입니다. **상하좌우**로 맞닿은 천 칸은 한 조각입니다(대각선은 이어지지 않습니다). 천 조각이 모두 몇 개인지 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `grid`: 길이가 같은 문자열 배열 (행·열 1개 이상 60개 이하, 글자는 `#` 또는 `.`)\n\n### 출력\n\n천 조각의 수\n\n### 예\n\n```text\n##..\n#..#\n..##\n```\n\n왼쪽 위 3칸과 오른쪽 아래 3칸, 두 조각입니다.",
    ),
    starterCode: starter("grid", "0"),
    examples: [c([["##..", "#..#", "..##"]], 2), c([["...."]], 0)],
    hiddenTests: [
      c([["#"]], 1),
      c([["#.#.#"]], 3),
      c([["###", "#.#", "###"]], 1),
      c([["#.", ".#"]], 2),
      c([["..#..", ".###.", "..#..", "#...#"]], 3),
      c([["#", ".", "#", "#"]], 2),
      c([bigInputs.islandsGrid], 1440),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "칸들을 정점, 상하좌우로 맞닿은 천 칸 쌍을 간선으로 보면 **연결 요소의 개수**를 세는 문제입니다.",
        ),
      },
      {
        title: "한 조각 칠하기",
        body: markdown(
          "아직 안 본 천 칸에서 탐색(DFS 또는 BFS)을 시작해 이어진 칸을 모두 '봤음'으로 표시하면, 그 조각은 다시 세지 않습니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown("`#.`/`.#`은 대각선으로만 닿아 있어 조각이 2개입니다."),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          '```javascript\nfunction solution(grid) {\n  // 아직 안 본 천 칸을 만나면 조각 하나를 세고, 너비 우선 탐색으로 이어진 칸을 모두 \'봤음\'으로 칠한다.\n  const rows = grid.length;\n  const seen = new Set();\n  let pieces = 0;\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < grid[r].length; c++) {\n      if (grid[r][c] !== "#" || seen.has(r + "," + c)) continue;\n      pieces++;\n      const queue = [[r, c]];\n      seen.add(r + "," + c);\n      for (let head = 0; head < queue.length; head++) {\n        const [y, x] = queue[head];\n        for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {\n          if (ny < 0 || ny >= rows || grid[ny][nx] !== "#") continue;\n          const key = ny + "," + nx;\n          if (seen.has(key)) continue;\n          seen.add(key);\n          queue.push([ny, nx]);\n        }\n      }\n    }\n  }\n  return pieces;\n}\n```\n\n칸마다 큐에 한 번만 들어가므로 시간·공간 모두 $O(R \\times C)$입니다.',
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 큐에 넣을 때 바로 표시해야 같은 칸이 여러 번 들어가지 않습니다.\n- 격자 밖 좌표를 먼저 걸러 냅니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "격자를 한 칸씩 보며 아직 방문하지 않은 천 칸을 만나면 조각 수를 1 늘리고, 그 칸에서 너비 우선 탐색으로 이어진 천 칸을 모두 방문 처리합니다.",
      ),
      keyIdea: markdown(
        "한 번의 탐색이 정확히 한 연결 요소를 칠합니다. 탐색을 시작한 횟수 = 조각 수입니다.",
      ),
      timeComplexity: "O(R × C)",
      spaceComplexity: "O(R × C)",
      complexityNote: "각 칸은 방문 표시가 되면 다시 큐에 들어가지 않습니다.",
      pitfalls: [
        "대각선까지 이웃으로 보아 조각을 적게 셉니다.",
        "큐에서 꺼낼 때 방문 표시를 해서 같은 칸이 여러 번 들어가 느려집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: 'function solution(grid) {\n  // 아직 안 본 천 칸을 만나면 조각 하나를 세고, 너비 우선 탐색으로 이어진 칸을 모두 \'봤음\'으로 칠한다.\n  const rows = grid.length;\n  const seen = new Set();\n  let pieces = 0;\n  for (let r = 0; r < rows; r++) {\n    for (let c = 0; c < grid[r].length; c++) {\n      if (grid[r][c] !== "#" || seen.has(r + "," + c)) continue;\n      pieces++;\n      const queue = [[r, c]];\n      seen.add(r + "," + c);\n      for (let head = 0; head < queue.length; head++) {\n        const [y, x] = queue[head];\n        for (const [ny, nx] of [[y + 1, x], [y - 1, x], [y, x + 1], [y, x - 1]]) {\n          if (ny < 0 || ny >= rows || grid[ny][nx] !== "#") continue;\n          const key = ny + "," + nx;\n          if (seen.has(key)) continue;\n          seen.add(key);\n          queue.push([ny, nx]);\n        }\n      }\n    }\n  }\n  return pieces;\n}\n',
        },
      ],
    },
    referenceSolution:
      'function solution(grid) {\n  const seen = grid.map((row) => Array(row.length).fill(false));\n  let count = 0;\n  for (let r = 0; r < grid.length; r++)\n    for (let c = 0; c < grid[r].length; c++) {\n      if (grid[r][c] !== "#" || seen[r][c]) continue;\n      count++;\n      const stack = [[r, c]];\n      seen[r][c] = true;\n      while (stack.length) {\n        const [y, x] = stack.pop();\n        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {\n          const ny = y + dy, nx = x + dx;\n          if (ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length && grid[ny][nx] === "#" && !seen[ny][nx]) {\n            seen[ny][nx] = true;\n            stack.push([ny, nx]);\n          }\n        }\n      }\n    }\n  return count;\n}\n',
  },
  {
    slug: "anagram-spools",
    title: "같은 글자 실패 묶기",
    level: 2,
    publishedAt: "2026-11-20T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["해시", "정렬", "문자열"],
    summary: "글자 순서만 다른 이름표끼리 묶을 때 묶음이 몇 개인지 셉니다.",
    statement: markdown(
      "실패마다 이름표가 붙어 있습니다. 두 이름표가 **같은 글자를 같은 개수만큼** 쓰고 순서만 다르면 같은 묶음에 넣습니다(예: `loom`과 `mool`). 묶음이 몇 개인지 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `words`: 영어 소문자 문자열 배열 (0개 이상 3,000개 이하, 각 0자 이상 20자 이하)\n\n### 출력\n\n묶음의 수\n\n### 예\n\n| 이름표 | 묶음 |\n| --- | --- |\n| loom, mool | 1 |\n| silk, kils | 2 |\n| spin | 3 |",
    ),
    starterCode: starter("words", "words.length"),
    examples: [c([["loom", "mool", "silk", "kils", "spin"]], 3), c([["a", "b", "a"]], 2)],
    hiddenTests: [
      c([[]], 0),
      c([["knot"]], 1),
      c([["ab", "ba", "abb", "bab", "bba", "a"]], 3),
      c([["", ""]], 1),
      c([["abc", "acb", "bca", "cab", "cba", "bac"]], 1),
      c([["aa", "a", "aaa"]], 3),
      c([bigInputs.anagramMany], 120),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "두 단어가 같은 묶음인지는 '글자를 정렬한 결과가 같은가'로 판단할 수 있습니다.",
        ),
      },
      {
        title: "대표값 만들기",
        body: markdown(
          "단어의 글자를 정렬한 문자열을 **대표값(키)**으로 쓰면, 같은 묶음은 같은 키를 갖습니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown(
          "`loom` → `lmoo`, `mool` → `lmoo`, `silk` → `ikls`. 서로 다른 키가 몇 개인지가 답입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          '```javascript\nfunction solution(words) {\n  // 글자를 정렬한 문자열이 같으면 같은 묶음이다. 그 문자열을 열쇠로 묶음 수를 센다.\n  const groups = new Set();\n  for (const word of words) {\n    const key = word.split("").sort().join("");\n    groups.add(key);\n  }\n  return groups.size;\n}\n```\n\n단어 n개, 길이 최대 L이면 시간 $O(n \\cdot L \\log L)$, 공간 $O(n \\cdot L)$입니다.',
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 빈 배열이면 0, 빈 문자열끼리는 같은 묶음입니다.\n- 글자 종류만 같고 개수가 다르면(`aa`와 `a`) 다른 묶음입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "단어마다 글자를 정렬한 문자열을 키로 만들어 Set에 넣고, Set의 크기를 돌려줍니다.",
      ),
      keyIdea: markdown(
        "순서를 무시한 비교는 '정렬한 결과 비교'로 바꿀 수 있습니다. 키가 같으면 같은 묶음입니다.",
      ),
      timeComplexity: "O(n · L log L)",
      spaceComplexity: "O(n · L)",
      complexityNote: "단어마다 길이 L 정렬, 키는 최대 n개 저장합니다.",
      pitfalls: [
        "글자 종류만 비교해 개수가 다른 단어를 같은 묶음으로 봅니다.",
        "모든 쌍을 비교해 O(n²)으로 느려집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: 'function solution(words) {\n  // 글자를 정렬한 문자열이 같으면 같은 묶음이다. 그 문자열을 열쇠로 묶음 수를 센다.\n  const groups = new Set();\n  for (const word of words) {\n    const key = word.split("").sort().join("");\n    groups.add(key);\n  }\n  return groups.size;\n}\n',
        },
      ],
    },
    referenceSolution:
      'function solution(words) {\n  return new Set(words.map((w) => [...w].sort().join(""))).size;\n}\n',
  },
  {
    slug: "pattern-subsets",
    title: "목표 길이 고르기",
    level: 2,
    publishedAt: "2026-11-20T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["백트래킹", "재귀"],
    summary: "실 조각 몇 개를 골라 길이 합이 목표와 같아지는 방법의 수를 셉니다.",
    statement: markdown(
      "길이가 적힌 실 조각이 있습니다. 조각을 **몇 개 골라**(순서는 상관없음, 각 조각은 한 번만) 길이 합이 정확히 `target`이 되게 하는 방법의 수를 돌려주는 solution 함수를 완성하세요. 길이가 같아도 다른 조각이면 다른 방법입니다.\n\n### 입력\n\n- `lengths`: 양의 정수 배열 (1개 이상 18개 이하, 각 값 1 이상 100 이하)\n- `target`: 목표 길이 (1 이상 1,000 이하)\n\n### 출력\n\n방법의 수\n\n### 예\n\n`[2, 3, 5, 7]`, target = 10 → `{3, 7}`, `{2, 3, 5}` 두 가지입니다.",
    ),
    starterCode: starter("lengths, target", "0"),
    examples: [c([[2, 3, 5, 7], 10], 2), c([[4, 6], 3], 0)],
    hiddenTests: [
      c([[1], 1], 1),
      c([[1], 2], 0),
      c([[1, 1, 1, 1], 2], 6),
      c([[5, 5, 5], 10], 3),
      c([[2, 4, 6, 8, 10], 12], 3),
      c([[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 55], 1),
      c([bigInputs.subsetBig, 50], 1198),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "조각마다 '고른다 / 안 고른다' 두 갈래라 경우는 최대 $2^{18} = 262{,}144$가지입니다. 모두 따져 볼 수 있는 크기입니다.",
        ),
      },
      {
        title: "갈래 그리기",
        body: markdown(
          "앞에서부터 조각 하나씩 정하며 내려가는 재귀(백트래킹)를 씁니다. 끝까지 정했을 때 합이 목표와 같으면 1을 셉니다.",
        ),
      },
      {
        title: "가지치기",
        body: markdown(
          "길이가 모두 양수라 지금까지의 합이 목표를 넘으면 더 내려가도 줄지 않습니다. 그 갈래는 바로 그만둡니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(lengths, target) {\n  // 실 하나마다 '넣는다/안 넣는다'를 정하며 내려간다(백트래킹). 길이가 모두 양수라 합이 넘치면 그 갈래는 버린다.\n  let count = 0;\n  function choose(index, sum) {\n    if (sum > target) return;\n    if (index === lengths.length) {\n      if (sum === target) count++;\n      return;\n    }\n    choose(index + 1, sum + lengths[index]);\n    choose(index + 1, sum);\n  }\n  choose(0, 0);\n  return count;\n}\n```\n\n최악 시간 $O(2^n)$, 재귀 깊이만큼 공간 $O(n)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 같은 길이의 조각도 서로 다른 조각이라 따로 셉니다(`[1, 1, 1, 1]`, 2 → 6가지).\n- 아무것도 고르지 않은 경우는 합이 0이라 target ≥ 1이면 세지 않습니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "재귀 함수 choose(index, sum)가 index번째 조각을 넣는 갈래와 빼는 갈래로 나뉘어 내려가고, 끝에서 sum이 target과 같으면 개수를 늘립니다.",
      ),
      keyIdea: markdown(
        "모든 값이 양수이므로 sum > target이면 그 아래 갈래는 모두 실패합니다(가지치기).",
      ),
      timeComplexity: "O(2^n)",
      spaceComplexity: "O(n)",
      complexityNote: "n ≤ 18이라 2^n은 약 26만으로 충분히 빠릅니다. 재귀 깊이는 n입니다.",
      pitfalls: [
        "같은 값을 하나로 합쳐 세어 방법 수를 줄입니다.",
        "합이 넘친 갈래를 끝까지 내려가 불필요하게 느려집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(lengths, target) {\n  // 실 하나마다 '넣는다/안 넣는다'를 정하며 내려간다(백트래킹). 길이가 모두 양수라 합이 넘치면 그 갈래는 버린다.\n  let count = 0;\n  function choose(index, sum) {\n    if (sum > target) return;\n    if (index === lengths.length) {\n      if (sum === target) count++;\n      return;\n    }\n    choose(index + 1, sum + lengths[index]);\n    choose(index + 1, sum);\n  }\n  choose(0, 0);\n  return count;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(lengths, target) {\n  let count = 0;\n  const go = (i, sum) => {\n    if (i === lengths.length) { if (sum === target) count++; return; }\n    go(i + 1, sum);\n    go(i + 1, sum + lengths[i]);\n  };\n  go(0, 0);\n  return count;\n}\n",
  },
];
