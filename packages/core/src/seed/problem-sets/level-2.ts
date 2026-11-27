import { codeBlock, doc, h, p, t, ul } from "@unravel/domain";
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
];
