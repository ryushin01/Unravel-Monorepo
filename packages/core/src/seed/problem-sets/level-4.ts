import { markdown } from "@unravel/domain";
import { bigInputs } from "./big-inputs";
import { codeBlock, doc, h, p, t, ul } from "./markdown";
import { c, editorial, type SeedProblem, starter, step } from "./shared";

// Lv.4 상급
// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, level-4.test.ts가 참고 풀이·모범 답안·해설 코드로 모두 다시 확인한다.

const lisAnswer =
  "function solution(lengths) {\n  // tails[k] = 길이가 k + 1인 증가 부분 수열의 끝값 가운데 가장 작은 값\n  const tails = [];\n  for (const x of lengths) {\n    // x 이상인 첫 위치를 이분 탐색으로 찾는다(순증가이므로 '이상').\n    let lo = 0;\n    let hi = tails.length;\n    while (lo < hi) {\n      const mid = (lo + hi) >> 1;\n      if (tails[mid] >= x) hi = mid;\n      else lo = mid + 1;\n    }\n    tails[lo] = x; // 끝값을 더 작게 바꾸거나 길이를 하나 늘린다.\n  }\n  return tails.length;\n}";
const mstAnswer =
  "function solution(n, links) {\n  // 유니온 파인드: 같은 덩어리인지 빠르게 확인한다.\n  const parent = Array.from({ length: n }, (_, i) => i);\n  const find = (x) => {\n    while (parent[x] !== x) {\n      parent[x] = parent[parent[x]]; // 경로를 절반으로 줄인다.\n      x = parent[x];\n    }\n    return x;\n  };\n  // 싼 연결부터 본다(크루스칼).\n  const sorted = [...links].sort((a, b) => a[2] - b[2]);\n  let total = 0;\n  let joined = 0;\n  for (const [a, b, cost] of sorted) {\n    const ra = find(a);\n    const rb = find(b);\n    if (ra === rb) continue; // 이미 이어져 있으면 사이클이 생기므로 건너뛴다.\n    parent[ra] = rb;\n    total += cost;\n    joined++;\n    if (joined === n - 1) break;\n  }\n  return joined === n - 1 ? total : -1;\n}";
const increasing = Array.from({ length: 100_000 }, (_, i) => i);
const decreasing = Array.from({ length: 100_000 }, (_, i) => 100_000 - i);
const blocks = Array.from({ length: 100_000 }, (_, i) => i % 1_000);
const chainLinks = [
  ...Array.from({ length: 9_999 }, (_, i) => [i, i + 1, (i % 7) + 1]),
  ...Array.from({ length: 9_998 }, (_, i) => [0, i + 2, 1_000_000]),
];
const starLinks = [
  ...Array.from({ length: 9_999 }, (_, i) => [i + 1, i + 2 === 10_000 ? 1 : i + 2, 1_000_000]),
  ...Array.from({ length: 9_999 }, (_, i) => [0, i + 1, i + 1]),
];

export const level4Problems: SeedProblem[] = [
  {
    slug: "untie-order",
    title: "푸는 순서",
    level: 4,
    publishedAt: "2026-11-09T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "규칙을 화살표(a → b)로 보면 위상 정렬 문제입니다. 들어오는 화살표가 없는(먼저 풀 것이 남지 않은) 매듭을 후보로 두고, 후보 가운데 번호가 가장 작은 것을 꺼내 풉니다. 그 매듭에서 나가는 화살표를 지우면 새 후보가 생깁니다.",
        ),
      ],
      keyIdea: [
        p(
          "'매 순간 가장 작은 번호'는 후보 집합을 최소 힙으로 두면 O(log n)에 꺼낼 수 있습니다. 다 풀지 못하고 후보가 바닥나면 규칙에 사이클이 있는 것입니다.",
        ),
      ],
      time: "O((n + m) log n)",
      space: "O(n + m)",
      complexityNote:
        "m은 규칙 수입니다. 매듭마다 힙에 한 번 넣고 꺼내며, 규칙마다 진입 차수를 한 번 줄입니다. 후보를 매번 정렬하면 O(n² log n)까지 느려질 수 있습니다.",
      pitfalls: [
        "후보를 큐(먼저 들어온 순)로 꺼내 '가장 작은 번호' 조건을 어깁니다.",
        "사이클이 있을 때 일부만 푼 순서를 그대로 돌려줍니다. 길이가 n이 아니면 빈 배열입니다.",
        "같은 규칙이 여러 번 나오면 진입 차수도 여러 번 늘어나야 합니다. 중복을 지우면 차수가 어긋나지 않게 함께 처리합니다.",
      ],
      javascript:
        "function solution(n, rules) {\n  const next = Array.from({ length: n + 1 }, () => []);\n  const indegree = new Array(n + 1).fill(0);\n  for (const [a, b] of rules) {\n    next[a].push(b);\n    indegree[b]++;\n  }\n  // 가장 작은 번호를 꺼내는 최소 힙\n  const heap = [];\n  const push = (v) => {\n    heap.push(v);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p] <= heap[i]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l] < heap[m]) m = l;\n        if (r < heap.length && heap[r] < heap[m]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  for (let v = 1; v <= n; v++) if (indegree[v] === 0) push(v);\n  const order = [];\n  while (heap.length > 0) {\n    const v = pop();\n    order.push(v);\n    // v를 풀었으니 v 다음 매듭의 '먼저 풀 것' 수를 줄인다.\n    for (const w of next[v]) if (--indegree[w] === 0) push(w);\n  }\n  // 다 풀지 못했다면 규칙이 서로 맞물린 것이다.\n  return order.length === n ? order : [];\n}\n",
    }),
    referenceSolution:
      "function solution(n, rules) {\n  const next = Array.from({ length: n + 1 }, () => []);\n  const indegree = new Array(n + 1).fill(0);\n  for (const [a, b] of rules) { next[a].push(b); indegree[b]++; }\n  const ready = [];\n  for (let v = 1; v <= n; v++) if (indegree[v] === 0) ready.push(v);\n  const order = [];\n  while (ready.length) {\n    ready.sort((a, b) => a - b);\n    const v = ready.shift();\n    order.push(v);\n    for (const w of next[v]) if (--indegree[w] === 0) ready.push(w);\n  }\n  return order.length === n ? order : [];\n}\n",
  },
  {
    slug: "shortest-thread-path",
    title: "가장 짧은 실길",
    level: 4,
    publishedAt: "2026-11-10T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "모든 이동의 비용이 1로 같으므로 너비 우선 탐색(BFS)이 최단 거리를 줍니다. 출발 칸에서 한 걸음에 닿는 칸, 두 걸음에 닿는 칸… 순으로 넓혀 가다가 도착 칸을 처음 만나면 그 걸음 수가 답입니다.",
        ),
      ],
      keyIdea: [
        p(
          "BFS는 거리 순서대로 칸을 처음 방문합니다. 그래서 칸을 처음 방문할 때 '방문함'으로 표시하면 다시 볼 필요가 없고, 도착 칸을 처음 꺼낸 순간이 최단입니다.",
        ),
      ],
      time: "O(R × C)",
      space: "O(R × C)",
      complexityNote: "칸마다 큐에 한 번 들어가고 이웃 4칸을 봅니다. 500 × 500이면 25만 칸입니다.",
      pitfalls: [
        "DFS로 처음 찾은 경로를 답으로 써 최단이 아닌 거리를 돌려줍니다.",
        "큐에서 꺼낼 때 방문 표시를 해 같은 칸이 큐에 여러 번 들어가 느려집니다. 넣을 때 표시합니다.",
        "출발 칸이나 도착 칸이 막힌 경우, 1 × 1 격자인 경우를 빠뜨립니다.",
        "'r,c' 문자열 키를 Set에 넣으면 느립니다. r × C + c 숫자 인덱스와 배열을 씁니다.",
      ],
      javascript:
        "function solution(grid) {\n  const R = grid.length;\n  const C = grid[0].length;\n  if (grid[0][0] === '#' || grid[R - 1][C - 1] === '#') return -1;\n  // 칸을 r * C + c 번호로 다루고, 출발에서의 거리를 적는다(-1은 아직 못 감).\n  const dist = new Int32Array(R * C).fill(-1);\n  const queue = new Int32Array(R * C);\n  let head = 0;\n  let tail = 0;\n  dist[0] = 0;\n  queue[tail++] = 0;\n  const dr = [1, -1, 0, 0];\n  const dc = [0, 0, 1, -1];\n  while (head < tail) {\n    const cell = queue[head++];\n    const r = Math.floor(cell / C);\n    const c = cell % C;\n    if (r === R - 1 && c === C - 1) return dist[cell];\n    for (let d = 0; d < 4; d++) {\n      const nr = r + dr[d];\n      const nc = c + dc[d];\n      if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === '#') continue;\n      const next = nr * C + nc;\n      if (dist[next] !== -1) continue;\n      dist[next] = dist[cell] + 1; // 넣을 때 방문 표시\n      queue[tail++] = next;\n    }\n  }\n  return -1;\n}\n",
    }),
    referenceSolution:
      "function solution(grid) {\n  const R = grid.length, C = grid[0].length;\n  if (grid[0][0] === '#' || grid[R - 1][C - 1] === '#') return -1;\n  const seen = new Set(['0,0']);\n  let frontier = [[0, 0]];\n  for (let d = 0; frontier.length; d++) {\n    const nextFrontier = [];\n    for (const [r, c] of frontier) {\n      if (r === R - 1 && c === C - 1) return d;\n      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {\n        if (nr < 0 || nc < 0 || nr >= R || nc >= C || grid[nr][nc] === '#' || seen.has(nr + ',' + nc)) continue;\n        seen.add(nr + ',' + nc);\n        nextFrontier.push([nr, nc]);\n      }\n    }\n    frontier = nextFrontier;\n  }\n  return -1;\n}\n",
  },
  {
    slug: "merge-spools",
    title: "실패 합치기",
    level: 4,
    publishedAt: "2026-11-11T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "한 번 합친 실은 이후 합칠 때마다 다시 비용에 들어갑니다. 그래서 짧은 실일수록 여러 번, 긴 실일수록 적게 합쳐지게 해야 합니다. 매번 가장 짧은 두 실패를 합치는 그리디가 최적입니다(허프만 부호와 같은 원리).",
        ),
      ],
      keyIdea: [
        p(
          "'가장 짧은 두 개'를 반복해 꺼내야 하므로 최소 힙이 필요합니다. 매번 정렬하면 O(n² log n)입니다.",
        ),
      ],
      time: "O(n log n)",
      space: "O(n)",
      complexityNote: "합치기 n − 1번마다 힙에서 두 번 꺼내고 한 번 넣습니다(각 O(log n)).",
      pitfalls: [
        "처음에 한 번만 정렬하고 앞에서부터 차례로 합쳐, 합친 실이 다른 실보다 길어지는 경우를 놓칩니다.",
        "실패가 0개나 1개일 때 0을 돌려주지 않습니다.",
        "매번 sort와 shift를 써 10만 개에서 시간 초과가 납니다.",
      ],
      javascript:
        "function solution(spools) {\n  // 최소 힙: 가장 짧은 실패를 O(log n)에 꺼낸다.\n  const heap = [];\n  const push = (v) => {\n    heap.push(v);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const p = (i - 1) >> 1;\n      if (heap[p] <= heap[i]) break;\n      [heap[p], heap[i]] = [heap[i], heap[p]];\n      i = p;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      for (;;) {\n        const l = 2 * i + 1;\n        const r = l + 1;\n        let m = i;\n        if (l < heap.length && heap[l] < heap[m]) m = l;\n        if (r < heap.length && heap[r] < heap[m]) m = r;\n        if (m === i) break;\n        [heap[m], heap[i]] = [heap[i], heap[m]];\n        i = m;\n      }\n    }\n    return top;\n  };\n  for (const spool of spools) push(spool);\n  let cost = 0;\n  while (heap.length > 1) {\n    // 가장 짧은 두 실패를 합치고, 합친 실패를 다시 넣는다.\n    const merged = pop() + pop();\n    cost += merged;\n    push(merged);\n  }\n  return cost;\n}\n",
    }),
    referenceSolution:
      "function solution(spools) {\n  const a = [...spools];\n  let cost = 0;\n  while (a.length > 1) {\n    a.sort((x, y) => x - y);\n    const merged = a.shift() + a.shift();\n    cost += merged;\n    a.push(merged);\n  }\n  return cost;\n}\n",
  },
  {
    slug: "even-cuts",
    title: "같은 길이로 자르기",
    level: 4,
    publishedAt: "2026-11-12T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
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
    editorial: editorial({
      approach: [
        p(
          "길이 L이 가능하면 L보다 짧은 길이도 모두 가능합니다(조각이 더 많이 나옴). 이 단조성 덕분에 '가능한 가장 긴 L'을 이분 탐색으로 찾습니다. 각 L이 가능한지는 Σ⌊실 길이 / L⌋ ≥ k로 확인합니다.",
        ),
      ],
      keyIdea: [
        p(
          "답을 직접 구하는 대신 '이 값이 답이 될 수 있나?'를 묻는 결정 문제로 바꿉니다(매개변수 탐색). 결정은 O(n), 탐색은 O(log M)번입니다.",
        ),
      ],
      time: "O(n log M)",
      space: "O(1)",
      complexityNote:
        "M은 가장 긴 실 길이(10억 이하)라 약 30번 확인합니다. 길이를 1부터 하나씩 늘리면 최대 10억 번입니다.",
      pitfalls: [
        "가운데 값을 내림으로 구한 채 lo = mid로 두어 무한 반복에 빠집니다.",
        "어떤 길이로도 k조각을 못 만들 때 0을 돌려주지 않습니다.",
        "Math.max(...threads)는 원소가 아주 많으면 인자 수 한도를 넘을 수 있으니 반복문으로 최댓값을 구합니다.",
      ],
      javascript:
        "function solution(threads, k) {\n  // 길이 L로 k조각 이상 나오는가?\n  const enough = (L) => {\n    let pieces = 0;\n    for (const t of threads) pieces += Math.floor(t / L);\n    return pieces >= k;\n  };\n  let longest = 0;\n  for (const t of threads) if (t > longest) longest = t;\n  // lo는 늘 가능한 값(0은 '답 없음'), hi는 후보의 끝\n  let lo = 0;\n  let hi = longest;\n  while (lo < hi) {\n    const mid = Math.floor((lo + hi + 1) / 2); // 올림해야 lo = mid에서 범위가 준다\n    if (enough(mid)) lo = mid;\n    else hi = mid - 1;\n  }\n  return lo;\n}\n",
    }),
    referenceSolution:
      "function solution(threads, k) {\n  let lo = 1, hi = Math.max(...threads), best = 0;\n  while (lo <= hi) {\n    const mid = Math.floor((lo + hi) / 2);\n    let count = 0;\n    for (const t of threads) count += Math.floor(t / mid);\n    if (count >= k) { best = mid; lo = mid + 1; } else hi = mid - 1;\n  }\n  return best;\n}\n",
  },
  {
    slug: "rising-threads",
    title: "점점 길어지는 실",
    level: 4,
    publishedAt: "2026-11-16T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["DP", "이분 탐색"],
    summary: "순서를 지킨 채 고른 실이 점점 길어지는 가장 긴 묶음을 찾습니다.",
    statement: doc(
      p(
        "실이 일렬로 걸려 있습니다. 몇 가닥을 골라 걸린 순서를 바꾸지 않고 늘어놓았을 때, 뒤로 갈수록 ",
        t("길이가 엄격히 길어지게", "bold"),
        " 만들려고 합니다.",
      ),
      p("고를 수 있는 실의 최대 개수를 돌려주세요. 길이가 같은 실은 '길어진' 것이 아닙니다."),
      h(3, "입력"),
      ul([
        t("lengths", "code"),
        ": 정수 배열 (길이 0 이상 100,000 이하, 각 값은 −10억 이상 10억 이하)",
      ]),
      h(3, "출력"),
      p("가장 긴 순증가 부분 수열의 길이. 빈 배열이면 0입니다."),
      h(3, "제한"),
      p("길이가 10만이므로 O(n²) 풀이는 시간 안에 끝나지 않습니다."),
    ),
    starterCode: starter("lengths", "lengths.length"),
    examples: [c([[5, 2, 8, 6, 3, 6, 9, 7]], 4), c([[7, 7, 7]], 1)],
    hiddenTests: [
      c([[]], 0),
      c([[42]], 1),
      c([[1, 2, 3, 4, 5]], 5),
      c([[5, 4, 3, 2, 1]], 1),
      c([[1, 3, 2, 4, 3, 5]], 4),
      c([[2, 2, 3, 3, 4, 4]], 3),
      c([[-3, -1, -2, 0]], 3),
      c([increasing], 100_000),
      c([decreasing], 1),
      c([blocks], 1_000),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "연속할 필요는 없지만 순서는 지켜야 합니다. '엄격히' 길어져야 하므로 같은 길이는 이어 붙일 수 없습니다.",
        ),
      ),
      step(
        "O(n²) 동적 계획법부터",
        p(
          "dp[i] = i번 실로 끝나는 가장 긴 묶음의 길이로 두면, dp[i] = 1 + max(dp[j]) (j < i, lengths[j] < lengths[i])입니다. 맞지만 10만 개에서는 50억 번 비교합니다.",
        ),
      ),
      step(
        "끝값을 기억하는 배열",
        p(
          "tails[k]에 '길이 k + 1인 묶음이 가질 수 있는 가장 작은 끝값'을 둡니다. 끝값이 작을수록 뒤에 이어 붙이기 쉽습니다. tails는 늘 오름차순이라 새 실이 들어갈 자리를 이분 탐색으로 찾습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(lisAnswer),
        p("실마다 이분 탐색 한 번이므로 O(n log n), tails에 최대 n칸입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "'초과인 첫 위치'를 찾으면 같은 길이를 이어 붙여 비감소 수열의 길이가 나옵니다. 순증가는 '이상인 첫 위치'입니다.",
          ],
          ["tails 자체는 실제 묶음이 아닙니다. 길이만 맞습니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "O(n²) DP의 '이전 원소 가운데 가장 긴 것' 찾기를 빠르게 하는 것이 핵심입니다. 길이별로 가능한 가장 작은 끝값만 남기면 그 배열은 정렬되어 있고, 새 원소는 이분 탐색 한 번으로 갱신됩니다.",
        ),
      ],
      keyIdea: [
        p(
          "같은 길이의 묶음이라면 끝값이 작은 쪽이 언제나 더 유리합니다. 그래서 길이마다 최소 끝값 하나만 기억해도 답을 잃지 않습니다.",
        ),
      ],
      time: "O(n log n)",
      space: "O(n)",
      complexityNote: "원소마다 tails에서 이분 탐색(log n) 한 번입니다. tails 길이가 곧 답입니다.",
      pitfalls: [
        "이분 탐색 조건을 > 로 써 같은 값을 이어 붙입니다(비감소가 됨).",
        "O(n²) DP를 그대로 제출해 10만 개에서 시간 초과가 납니다.",
        "빈 배열에서 0이 아닌 값을 돌려줍니다.",
      ],
      javascript: `${lisAnswer}\n`,
    }),
    referenceSolution:
      "function solution(lengths) {\n  const t = [];\n  for (const x of lengths) {\n    let lo = 0, hi = t.length;\n    while (lo < hi) { const m = (lo + hi) >> 1; if (t[m] < x) lo = m + 1; else hi = m; }\n    t[lo] = x;\n  }\n  return t.length;\n}\n",
  },
  {
    slug: "loom-network",
    title: "베틀 잇기",
    level: 4,
    publishedAt: "2026-11-16T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그래프", "유니온 파인드", "그리디"],
    summary: "베틀을 모두 이어 실을 주고받게 하는 가장 싼 연결 비용을 구합니다.",
    statement: doc(
      p(
        "공방의 베틀 n대(0번부터 n−1번)를 실 통로로 이어, 어느 베틀에서든 다른 모든 베틀로 실을 보낼 수 있게 하려 합니다. 다른 베틀을 거쳐 가도 됩니다.",
      ),
      p(
        "놓을 수 있는 통로 후보 ",
        t("[a, b, cost]", "code"),
        "가 주어집니다. 통로는 양방향입니다. 모든 베틀을 잇는 데 드는 비용 합계의 최솟값을 돌려주세요.",
      ),
      h(3, "입력"),
      ul(
        [t("n", "code"), ": 베틀 수 (1 이상 10,000 이하)"],
        [
          t("links", "code"),
          ": [a, b, cost] 배열 (0개 이상 50,000개 이하, 0 ≤ a, b < n, cost는 1 이상 1,000,000 이하). a = b인 통로나 같은 두 베틀 사이의 통로가 여러 개 있을 수 있습니다.",
        ],
      ),
      h(3, "출력"),
      p("최소 비용 합계. 베틀이 1대면 0, 모두 이을 방법이 없으면 −1입니다."),
    ),
    starterCode: starter("n, links", "0"),
    examples: [
      c(
        [
          4,
          [
            [0, 1, 3],
            [1, 2, 1],
            [2, 3, 4],
            [0, 3, 2],
            [0, 2, 5],
          ],
        ],
        6,
      ),
      c([3, [[0, 1, 5]]], -1),
    ],
    hiddenTests: [
      c([1, []], 0),
      c([2, []], -1),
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
          3,
          [
            [0, 0, 1],
            [0, 1, 2],
            [1, 2, 2],
          ],
        ],
        4,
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
          4,
          [
            [0, 1, 1],
            [2, 3, 1],
          ],
        ],
        -1,
      ),
      c([10_000, chainLinks], 39_990),
      c([10_000, starLinks], 49_995_000),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "모든 베틀이 이어지기만 하면 되므로, 고른 통로에 사이클이 있으면 그중 하나는 필요 없습니다. 답은 n − 1개 통로로 된 트리(최소 신장 트리)입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "비용 순으로 1(1–2), 2(0–3), 3(0–1)을 고르면 네 대가 모두 이어집니다. 4(2–3)와 5(0–2)는 이미 이어진 베틀 사이라 필요 없습니다. 합은 6입니다.",
        ),
      ),
      step(
        "풀이 방법 고르기",
        p(
          "싼 통로부터 보며, 두 끝이 아직 다른 덩어리일 때만 고릅니다(크루스칼). '같은 덩어리인가'는 유니온 파인드로 거의 O(1)에 확인합니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(mstAnswer),
        p("정렬이 O(m log m)으로 가장 크고, 유니온 파인드는 거의 상수 시간입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["고른 통로가 n − 1개가 안 되면 끊어진 베틀이 있으니 −1입니다."],
          ["자기 자신으로 가는 통로(a = b)는 같은 덩어리라 저절로 건너뜁니다."],
          ["입력 배열을 그대로 sort하면 원본이 바뀝니다. 복사해서 정렬합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "최소 신장 트리를 구합니다. 크루스칼은 통로를 비용 순으로 정렬해 사이클을 만들지 않는 것만 고르고, 프림은 한 베틀에서 시작해 가장 싼 바깥 통로를 힙으로 골라 넓혀 갑니다. 통로 목록이 주어졌으니 크루스칼이 간단합니다.",
        ),
      ],
      keyIdea: [
        p(
          "어떤 덩어리와 나머지를 잇는 통로 가운데 가장 싼 것은 언제나 어떤 최소 신장 트리에 들어갑니다(자르기 성질). 그래서 싼 것부터 욕심내도 됩니다.",
        ),
      ],
      time: "O(m log m)",
      space: "O(n + m)",
      complexityNote:
        "m은 통로 수입니다. 정렬 O(m log m), 경로 압축 유니온 파인드는 통로마다 거의 O(1)입니다.",
      pitfalls: [
        "이어졌는지 확인하지 않고 비용 합만 돌려줘 끊어진 경우 −1을 놓칩니다.",
        "find에 경로 압축이 없으면 일자로 늘어진 덩어리에서 느려집니다.",
        "같은 덩어리인지 DFS로 매번 확인해 O(n·m)이 됩니다.",
      ],
      javascript: `${mstAnswer}\n`,
    }),
    referenceSolution:
      "function solution(n, links) {\n  const p = Array.from({ length: n }, (_, i) => i);\n  const f = (x) => { while (p[x] !== x) x = p[x] = p[p[x]]; return x; };\n  let total = 0, used = 0;\n  for (const [a, b, w] of [...links].sort((x, y) => x[2] - y[2])) {\n    const ra = f(a), rb = f(b);\n    if (ra !== rb) { p[ra] = rb; total += w; used++; }\n  }\n  return used === n - 1 ? total : -1;\n}\n",
  },
  // 1.6.0: 처음부터 마크다운으로 쓴 문제(표·수식·코드 블록). 큰 입력은 big-inputs.ts.
  {
    slug: "ferry-network",
    title: "뱃길 공방 잇기",
    level: 4,
    publishedAt: "2026-11-22T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그래프", "최소 신장 트리", "프림"],
    summary: "섬 공방 사이 거리가 맨해튼 거리일 때 모든 공방을 잇는 가장 싼 뱃길 비용을 구합니다.",
    statement: markdown(
      "섬마다 공방이 하나씩 있고, 공방의 좌표가 `[x, y]`로 주어집니다. 두 공방을 뱃길로 잇는 비용은 **맨해튼 거리** $|x_1 - x_2| + |y_1 - y_2|$입니다. 모든 공방이 (직접 또는 거쳐서) 이어지도록 뱃길을 놓을 때 비용 합의 최솟값을 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `points`: 좌표 배열 (0개 이상 400개 이하, 각 좌표 $-10^6$ 이상 $10^6$ 이하). 같은 좌표가 여러 번 나올 수 있습니다.\n\n### 출력\n\n비용 합의 최솟값 (공방이 0개나 1개면 0)",
    ),
    starterCode: starter("points", "0"),
    examples: [
      c(
        [
          [
            [0, 0],
            [2, 2],
            [3, 10],
            [5, 2],
            [7, 0],
          ],
        ],
        20,
      ),
      c(
        [
          [
            [1, 1],
            [4, 1],
          ],
        ],
        3,
      ),
    ],
    hiddenTests: [
      c([[]], 0),
      c([[[5, 5]]], 0),
      c(
        [
          [
            [0, 0],
            [0, 0],
            [1, 1],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [-3, -3],
            [3, 3],
            [-3, 3],
            [3, -3],
          ],
        ],
        18,
      ),
      c(
        [
          [
            [0, 0],
            [1, 0],
            [2, 0],
            [3, 0],
            [100, 100],
          ],
        ],
        200,
      ),
      c(
        [
          [
            [1000000, 0],
            [-1000000, 0],
          ],
        ],
        2000000,
      ),
      c([bigInputs.ferryPoints], 16076),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "모든 공방을 잇는 가장 싼 간선 집합은 **최소 신장 트리**입니다. 다만 어느 두 공방이든 이을 수 있어 간선이 $n(n-1)/2$개(400개면 약 8만 개)입니다.",
        ),
      },
      {
        title: "간선을 만들지 않는 프림",
        body: markdown(
          "프림 알고리즘은 '지금 나무에서 가장 싸게 닿는 공방'을 하나씩 붙입니다. `best[v]`(나무에서 v까지 가장 싼 비용)만 배열로 갱신하면 간선 목록 없이 $O(n^2)$에 끝납니다.",
        ),
      },
      {
        title: "작은 예로 따라가기",
        body: markdown(
          "예시 1에서 (0,0)부터 시작하면 (2,2) 4, (5,2) 3, (7,0) 4, 마지막 (3,10)은 (2,2)에서 9 → 합 20입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(points) {\n  // 모든 쌍이 이어질 수 있는 촘촘한 그래프라 간선을 만들지 않고 프림 알고리즘을 O(n²)으로 돌린다.\n  // best[v]: 지금까지 만든 나무에서 v로 가는 가장 싼 뱃길\n  const n = points.length;\n  const inTree = new Array(n).fill(false);\n  const best = new Array(n).fill(Infinity);\n  if (n > 0) best[0] = 0;\n  let total = 0;\n  for (let added = 0; added < n; added++) {\n    let u = -1;\n    for (let i = 0; i < n; i++) {\n      if (!inTree[i] && (u === -1 || best[i] < best[u])) u = i;\n    }\n    inTree[u] = true;\n    total += best[u];\n    const [ux, uy] = points[u];\n    for (let v = 0; v < n; v++) {\n      if (inTree[v]) continue;\n      const cost = Math.abs(ux - points[v][0]) + Math.abs(uy - points[v][1]);\n      if (cost < best[v]) best[v] = cost;\n    }\n  }\n  return total;\n}\n```\n\n시간 $O(n^2)$, 공간 $O(n)$입니다. 촘촘한 그래프에서는 힙을 쓰는 것보다 빠릅니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 공방이 0개면 반복이 돌지 않아 0, 1개면 시작 비용 0만 더해 0입니다.\n- 같은 좌표의 공방은 비용 0으로 이어집니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "프림 알고리즘을 O(n²)로 구현합니다. 나무에 들어가지 않은 공방 가운데 best가 가장 작은 공방을 붙이고, 그 공방 기준으로 나머지 공방의 best를 갱신합니다.",
      ),
      keyIdea: markdown(
        "완전 그래프(간선 O(n²))에서는 간선을 정렬하는 크루스칼보다, 배열 기반 프림 O(n²)가 메모리와 시간 모두 유리합니다.",
      ),
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      complexityNote: "n번 반복마다 n개 공방을 훑어 가장 싼 공방을 고르고 best를 갱신합니다.",
      pitfalls: [
        "모든 간선을 만들어 정렬해 메모리와 시간이 크게 늘어납니다.",
        "best 갱신 때 이미 나무에 든 공방까지 바꿔 합계가 틀어집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(points) {\n  // 모든 쌍이 이어질 수 있는 촘촘한 그래프라 간선을 만들지 않고 프림 알고리즘을 O(n²)으로 돌린다.\n  // best[v]: 지금까지 만든 나무에서 v로 가는 가장 싼 뱃길\n  const n = points.length;\n  const inTree = new Array(n).fill(false);\n  const best = new Array(n).fill(Infinity);\n  if (n > 0) best[0] = 0;\n  let total = 0;\n  for (let added = 0; added < n; added++) {\n    let u = -1;\n    for (let i = 0; i < n; i++) {\n      if (!inTree[i] && (u === -1 || best[i] < best[u])) u = i;\n    }\n    inTree[u] = true;\n    total += best[u];\n    const [ux, uy] = points[u];\n    for (let v = 0; v < n; v++) {\n      if (inTree[v]) continue;\n      const cost = Math.abs(ux - points[v][0]) + Math.abs(uy - points[v][1]);\n      if (cost < best[v]) best[v] = cost;\n    }\n  }\n  return total;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(points) {\n  const n = points.length;\n  if (n <= 1) return 0;\n  const inTree = Array(n).fill(false);\n  const best = Array(n).fill(Infinity);\n  best[0] = 0;\n  let total = 0;\n  for (let k = 0; k < n; k++) {\n    let u = -1;\n    for (let i = 0; i < n; i++) if (!inTree[i] && (u === -1 || best[i] < best[u])) u = i;\n    inTree[u] = true;\n    total += best[u];\n    for (let v = 0; v < n; v++) {\n      if (inTree[v]) continue;\n      const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]);\n      if (d < best[v]) best[v] = d;\n    }\n  }\n  return total;\n}\n",
  },
  {
    slug: "tension-minimum",
    title: "가장 느슨한 구간",
    level: 4,
    publishedAt: "2026-11-22T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["세그먼트 트리"],
    summary: "장력 값을 바꾸면서 구간 최솟값을 묻는 요청을 빠르게 처리합니다.",
    statement: markdown(
      '베틀의 실 n가닥 장력이 `tension`에 있습니다. 요청이 차례로 들어옵니다.\n\n- `["set", i, v]`: i번 가닥의 장력을 v로 바꿉니다.\n- `["min", l, r]`: l번부터 r번까지(양 끝 포함) 장력의 최솟값을 잽니다.\n\n모든 `min` 요청의 답을 **더한 값**을 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `tension`: 양의 정수 배열 (1개 이상 5,000개 이하, 각 값 20,000 이하)\n- `ops`: 요청 배열 (0개 이상 5,000개 이하), $0 \\le l \\le r < n$\n\n### 출력\n\n`min` 답의 합 (`min`이 없으면 0)\n\n### 예\n\n| 요청 | 장력 | 답 |\n| --- | --- | ---: |\n| min 0 4 | 5 2 8 6 3 | 2 |\n| set 1 9 | 5 9 8 6 3 | |\n| min 0 2 | | 5 |\n| min 2 3 | | 6 |\n\n합은 13입니다.',
    ),
    starterCode: starter("tension, ops", "0"),
    examples: [
      c(
        [
          [5, 2, 8, 6, 3],
          [
            ["min", 0, 4],
            ["set", 1, 9],
            ["min", 0, 2],
            ["min", 2, 3],
          ],
        ],
        13,
      ),
      c(
        [
          [7],
          [
            ["min", 0, 0],
            ["set", 0, 1],
            ["min", 0, 0],
          ],
        ],
        8,
      ),
    ],
    hiddenTests: [
      c([[4, 4, 4], []], 0),
      c([[1, 2, 3], [["min", 1, 1]]], 2),
      c(
        [
          [9, 8, 7, 6],
          [
            ["set", 3, 10],
            ["min", 0, 3],
            ["set", 2, 1],
            ["min", 2, 3],
            ["min", 0, 1],
          ],
        ],
        16,
      ),
      c(
        [
          [3, 1],
          [
            ["set", 1, 5],
            ["set", 0, 6],
            ["min", 0, 1],
          ],
        ],
        5,
      ),
      c(
        [
          [2, 9, 2, 9, 2, 9],
          [
            ["min", 1, 1],
            ["min", 1, 2],
            ["min", 3, 5],
            ["set", 4, 10],
            ["min", 3, 5],
          ],
        ],
        22,
      ),
      c([bigInputs.tensionArr, bigInputs.tensionOps], 21845),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "요청마다 구간을 훑으면 최악 $O(n \\cdot q)$ = 2,500만 번입니다. 값이 바뀌는 구간 질의에는 **세그먼트 트리**가 알맞습니다.",
        ),
      },
      {
        title: "트리 모양",
        body: markdown(
          "노드 하나가 구간 하나의 최솟값을 맡습니다. 뿌리는 전체, 자식은 반씩 나눈 구간입니다. 잎은 가닥 하나입니다.",
        ),
      },
      {
        title: "바꾸기와 묻기",
        body: markdown(
          "- set: 잎을 바꾸고 뿌리까지 올라가며 `min(왼쪽, 오른쪽)`을 다시 계산합니다.\n- min: 질문 구간에 완전히 들어가는 노드는 그 값을 쓰고, 걸치는 노드만 내려갑니다. 두 경우 모두 $O(\\log n)$입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          '```javascript\nfunction solution(tension, ops) {\n  // 구간 최솟값 세그먼트 트리(재귀). set은 잎 하나를 바꾸고 위로 다시 계산, min은 겹치는 구간만 내려간다.\n  const n = tension.length;\n  const tree = new Array(n * 4).fill(Infinity);\n  function build(node, lo, hi) {\n    if (lo === hi) {\n      tree[node] = tension[lo];\n      return;\n    }\n    const mid = (lo + hi) >> 1;\n    build(node * 2, lo, mid);\n    build(node * 2 + 1, mid + 1, hi);\n    tree[node] = Math.min(tree[node * 2], tree[node * 2 + 1]);\n  }\n  function update(node, lo, hi, index, value) {\n    if (lo === hi) {\n      tree[node] = value;\n      return;\n    }\n    const mid = (lo + hi) >> 1;\n    if (index <= mid) update(node * 2, lo, mid, index, value);\n    else update(node * 2 + 1, mid + 1, hi, index, value);\n    tree[node] = Math.min(tree[node * 2], tree[node * 2 + 1]);\n  }\n  function query(node, lo, hi, left, right) {\n    if (right < lo || hi < left) return Infinity;\n    if (left <= lo && hi <= right) return tree[node];\n    const mid = (lo + hi) >> 1;\n    return Math.min(query(node * 2, lo, mid, left, right), query(node * 2 + 1, mid + 1, hi, left, right));\n  }\n  if (n > 0) build(1, 0, n - 1);\n  let total = 0;\n  for (const [type, a, b] of ops) {\n    if (type === "set") update(1, 0, n - 1, a, b);\n    else total += query(1, 0, n - 1, a, b);\n  }\n  return total;\n}\n```\n\n만들기 $O(n)$, 요청마다 $O(\\log n)$, 공간 $O(n)$입니다.',
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 구간 밖 노드는 Infinity를 돌려줘야 최솟값 계산에 영향을 주지 않습니다.\n- 트리 배열은 넉넉히 4n 크기로 잡습니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "구간 최솟값 세그먼트 트리를 만들고, set은 점 갱신, min은 구간 질의로 처리하며 min 답을 더합니다.",
      ),
      keyIdea: markdown(
        "어떤 구간이든 O(log n)개의 노드 구간으로 나눠 덮을 수 있어, 그 노드 값들의 최솟값이 답입니다.",
      ),
      timeComplexity: "O(n + q log n)",
      spaceComplexity: "O(n)",
      complexityNote: "트리 높이가 log n이라 갱신과 질의가 각각 log n 노드만 지납니다.",
      pitfalls: [
        "구간 밖 노드에서 0을 돌려줘 최솟값이 0이 됩니다.",
        "set 뒤 부모 노드를 다시 계산하지 않아 옛 최솟값이 남습니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: 'function solution(tension, ops) {\n  // 구간 최솟값 세그먼트 트리(재귀). set은 잎 하나를 바꾸고 위로 다시 계산, min은 겹치는 구간만 내려간다.\n  const n = tension.length;\n  const tree = new Array(n * 4).fill(Infinity);\n  function build(node, lo, hi) {\n    if (lo === hi) {\n      tree[node] = tension[lo];\n      return;\n    }\n    const mid = (lo + hi) >> 1;\n    build(node * 2, lo, mid);\n    build(node * 2 + 1, mid + 1, hi);\n    tree[node] = Math.min(tree[node * 2], tree[node * 2 + 1]);\n  }\n  function update(node, lo, hi, index, value) {\n    if (lo === hi) {\n      tree[node] = value;\n      return;\n    }\n    const mid = (lo + hi) >> 1;\n    if (index <= mid) update(node * 2, lo, mid, index, value);\n    else update(node * 2 + 1, mid + 1, hi, index, value);\n    tree[node] = Math.min(tree[node * 2], tree[node * 2 + 1]);\n  }\n  function query(node, lo, hi, left, right) {\n    if (right < lo || hi < left) return Infinity;\n    if (left <= lo && hi <= right) return tree[node];\n    const mid = (lo + hi) >> 1;\n    return Math.min(query(node * 2, lo, mid, left, right), query(node * 2 + 1, mid + 1, hi, left, right));\n  }\n  if (n > 0) build(1, 0, n - 1);\n  let total = 0;\n  for (const [type, a, b] of ops) {\n    if (type === "set") update(1, 0, n - 1, a, b);\n    else total += query(1, 0, n - 1, a, b);\n  }\n  return total;\n}\n',
        },
      ],
    },
    referenceSolution:
      'function solution(tension, ops) {\n  const a = tension.slice();\n  let total = 0;\n  const size = 1 << Math.ceil(Math.log2(Math.max(1, a.length)));\n  const tree = Array(size * 2).fill(Infinity);\n  for (let i = 0; i < a.length; i++) tree[size + i] = a[i];\n  for (let i = size - 1; i > 0; i--) tree[i] = Math.min(tree[i * 2], tree[i * 2 + 1]);\n  for (const op of ops) {\n    if (op[0] === "set") {\n      let i = size + op[1];\n      tree[i] = op[2];\n      for (i >>= 1; i > 0; i >>= 1) tree[i] = Math.min(tree[i * 2], tree[i * 2 + 1]);\n    } else {\n      let lo = op[1] + size, hi = op[2] + size + 1, m = Infinity;\n      while (lo < hi) {\n        if (lo & 1) m = Math.min(m, tree[lo++]);\n        if (hi & 1) m = Math.min(m, tree[--hi]);\n        lo >>= 1; hi >>= 1;\n      }\n      total += m;\n    }\n  }\n  return total;\n}\n',
  },
  {
    slug: "motif-hash",
    title: "서로 다른 무늬 조각",
    level: 4,
    publishedAt: "2026-11-22T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["문자열", "해시", "롤링 해시"],
    summary: "긴 직물에서 길이가 k인 서로 다른 무늬 조각이 몇 종류인지 셉니다.",
    statement: markdown(
      '직물의 무늬를 문자열 `fabric`으로 적었습니다. 길이가 정확히 k인 **연속 부분 문자열**을 무늬 조각이라고 할 때, 서로 다른 무늬 조각이 몇 종류인지 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `fabric`: 영어 소문자 문자열 (0자 이상 40,000자 이하)\n- `k`: 조각 길이 (0 이상 40,000 이하)\n\n### 출력\n\n서로 다른 조각의 수. k = 0이거나 k가 문자열보다 길면 0입니다.\n\n### 예\n\n`"abcabc"`, k = 3 → `abc`, `bca`, `cab` 세 종류',
    ),
    starterCode: starter("fabric, k", "0"),
    examples: [c(["abcabc", 3], 3), c(["aaaa", 2], 1)],
    hiddenTests: [
      c(["", 1], 0),
      c(["a", 1], 1),
      c(["ab", 3], 0),
      c(["abab", 0], 0),
      c(["abcdefg", 1], 7),
      c(["abcdefg", 7], 1),
      c(["xyzxyzxyx", 2], 4),
      c([bigInputs.motifLong, 12], 19592),
      c([bigInputs.motifLong, 400], 19601),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "조각은 최대 $n - k + 1$개입니다. 조각을 문자열로 잘라 Set에 넣으면 조각 하나에 $O(k)$라 전체 $O(nk)$로, k가 크면 무겁습니다.",
        ),
      },
      {
        title: "롤링 해시",
        body: markdown(
          "문자열을 B진법 수로 보고 법 M으로 나눈 나머지를 해시로 씁니다. 창을 한 칸 옮길 때 맨 앞 글자 몫을 빼고, B를 곱한 뒤 새 글자를 더하면 $O(1)$에 다음 해시가 나옵니다.\n\n$$h' = \\big((h - c_{out} \\cdot B^{k-1}) \\cdot B + c_{in}\\big) \\bmod M$$",
        ),
      },
      {
        title: "충돌 줄이기",
        body: markdown(
          "서로 다른 조각이 같은 해시를 가질 수 있습니다(충돌). 법을 두 개 써서 해시 짝 $(h_1, h_2)$로 비교하면 충돌 가능성이 매우 작아집니다. JavaScript 수는 $2^{53}$까지만 정확하므로, $h \\times B$가 그 안에 들도록 법을 $2^{27}$ 근처(50331653, 100663319)로 둡니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(fabric, k) {\n  // 롤링 해시: 길이 k 창의 해시를 O(1)에 옮긴다. 두 개의 법(mod)으로 짝을 만들어 충돌을 줄인다.\n  const n = fabric.length;\n  if (k === 0 || k > n) return 0;\n  const B = 131;\n  const M1 = 50331653;\n  const M2 = 100663319;\n  // 곱이 2^53을 넘지 않도록 법을 2^27 근처로 둔다(131 × 1억 ≈ 1.3 × 10^10).\n  const mul = (a, b, m) => (a * b) % m;\n  let p1 = 1;\n  let p2 = 1;\n  for (let i = 0; i < k - 1; i++) {\n    p1 = mul(p1, B, M1);\n    p2 = mul(p2, B, M2);\n  }\n  let h1 = 0;\n  let h2 = 0;\n  for (let i = 0; i < k; i++) {\n    h1 = (mul(h1, B, M1) + fabric.charCodeAt(i)) % M1;\n    h2 = (mul(h2, B, M2) + fabric.charCodeAt(i)) % M2;\n  }\n  const seen = new Set([h1 * M2 + h2]);\n  for (let i = k; i < n; i++) {\n    const out = fabric.charCodeAt(i - k);\n    h1 = (h1 - mul(out, p1, M1) + M1) % M1;\n    h2 = (h2 - mul(out, p2, M2) + M2) % M2;\n    h1 = (mul(h1, B, M1) + fabric.charCodeAt(i)) % M1;\n    h2 = (mul(h2, B, M2) + fabric.charCodeAt(i)) % M2;\n    seen.add(h1 * M2 + h2);\n  }\n  return seen.size;\n}\n```\n\n시간 $O(n)$, 해시 저장 공간 $O(n)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 빼기 뒤 음수가 되지 않게 M을 더하고 나머지를 구합니다.\n- k가 0이거나 n보다 크면 조각이 없어 0입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "첫 창의 해시를 계산한 뒤 한 칸씩 굴리며 해시 짝을 Set에 넣고, Set 크기를 돌려줍니다.",
      ),
      keyIdea: markdown(
        "B^(k−1)을 미리 구해 두면 창을 옮길 때 빠지는 글자의 몫을 O(1)에 뺄 수 있습니다. 두 법의 짝으로 충돌을 사실상 없앱니다.",
      ),
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      complexityNote: "해시 계산이 글자마다 상수 번이고, Set에 최대 n개 들어갑니다.",
      pitfalls: [
        "한 법만 쓰거나 법이 작아 충돌로 종류 수가 줄어듭니다.",
        "큰 법(10^9 + 7)에 B를 곱하다 2^53을 넘어 정밀도가 깨집니다(법을 줄이거나 BigInt 사용).",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(fabric, k) {\n  // 롤링 해시: 길이 k 창의 해시를 O(1)에 옮긴다. 두 개의 법(mod)으로 짝을 만들어 충돌을 줄인다.\n  const n = fabric.length;\n  if (k === 0 || k > n) return 0;\n  const B = 131;\n  const M1 = 50331653;\n  const M2 = 100663319;\n  // 곱이 2^53을 넘지 않도록 법을 2^27 근처로 둔다(131 × 1억 ≈ 1.3 × 10^10).\n  const mul = (a, b, m) => (a * b) % m;\n  let p1 = 1;\n  let p2 = 1;\n  for (let i = 0; i < k - 1; i++) {\n    p1 = mul(p1, B, M1);\n    p2 = mul(p2, B, M2);\n  }\n  let h1 = 0;\n  let h2 = 0;\n  for (let i = 0; i < k; i++) {\n    h1 = (mul(h1, B, M1) + fabric.charCodeAt(i)) % M1;\n    h2 = (mul(h2, B, M2) + fabric.charCodeAt(i)) % M2;\n  }\n  const seen = new Set([h1 * M2 + h2]);\n  for (let i = k; i < n; i++) {\n    const out = fabric.charCodeAt(i - k);\n    h1 = (h1 - mul(out, p1, M1) + M1) % M1;\n    h2 = (h2 - mul(out, p2, M2) + M2) % M2;\n    h1 = (mul(h1, B, M1) + fabric.charCodeAt(i)) % M1;\n    h2 = (mul(h2, B, M2) + fabric.charCodeAt(i)) % M2;\n    seen.add(h1 * M2 + h2);\n  }\n  return seen.size;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(fabric, k) {\n  if (k > fabric.length || k === 0) return 0;\n  const seen = new Set();\n  for (let i = 0; i + k <= fabric.length; i++) seen.add(fabric.slice(i, i + k));\n  return seen.size;\n}\n",
  },
  {
    slug: "assign-artisans",
    title: "장인에게 일 나누기",
    level: 4,
    publishedAt: "2026-11-22T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["DP", "비트마스크"],
    summary: "장인 n명에게 일 n개를 하나씩 맡길 때 드는 비용의 최솟값을 구합니다.",
    statement: markdown(
      "장인 n명과 일 n개가 있습니다. `cost[i][j]`는 i번 장인이 j번 일을 맡을 때 드는 비용입니다. 장인마다 일을 **정확히 하나씩** 맡길 때 비용 합의 최솟값을 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `cost`: n × n 정수 배열 (1 ≤ n ≤ 12, 각 값 0 이상 1,000 이하)\n\n### 출력\n\n비용 합의 최솟값\n\n### 예\n\n```text\n4 1 3\n2 0 5\n3 2 2\n```\n\n0번 장인→1번 일(1), 1번→0번(2), 2번→2번(2)로 합 5가 가장 작습니다.",
    ),
    starterCode: starter("cost", "0"),
    examples: [
      c(
        [
          [
            [4, 1, 3],
            [2, 0, 5],
            [3, 2, 2],
          ],
        ],
        5,
      ),
      c([[[7]]], 7),
    ],
    hiddenTests: [
      c(
        [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        5,
      ),
      c(
        [
          [
            [5, 5],
            [5, 5],
          ],
        ],
        10,
      ),
      c(
        [
          [
            [9, 2, 7, 8],
            [6, 4, 3, 7],
            [5, 8, 1, 8],
            [7, 6, 9, 4],
          ],
        ],
        13,
      ),
      c(
        [
          [
            [1, 100, 100],
            [100, 1, 100],
            [100, 100, 1],
          ],
        ],
        3,
      ),
      c(
        [
          [
            [10, 1, 10, 10, 10],
            [10, 10, 1, 10, 10],
            [10, 10, 10, 1, 10],
            [10, 10, 10, 10, 1],
            [1, 10, 10, 10, 10],
          ],
        ],
        5,
      ),
      c([bigInputs.artisanCost], 70),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown("모든 배정을 따지면 $n! $가지, n = 12면 약 4.8억 가지라 너무 많습니다."),
      },
      {
        title: "상태를 집합으로",
        body: markdown(
          "어떤 일들을 이미 맡겼는지만 알면 남은 문제는 같습니다. 맡긴 일의 집합을 비트마스크로 적고, 장인은 앞에서부터 차례로 배정하면 **다음 장인 번호 = 마스크의 켜진 비트 수**입니다.",
        ),
      },
      {
        title: "점화식",
        body: markdown(
          "$$dp[mask \\mid 2^j] = \\min\\big(dp[mask \\mid 2^j],\\ dp[mask] + cost[\\text{popcount}(mask)][j]\\big)$$\n\n상태는 $2^{12} = 4{,}096$개뿐입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(cost) {\n  // dp[mask]: 앞에서부터 '맡긴 일 수'만큼의 장인에게 mask에 켜진 일을 나눠 준 최소 비용.\n  // 다음 장인 번호는 mask에 켜진 비트 수와 같다.\n  const n = cost.length;\n  const full = (1 << n) - 1;\n  const dp = new Array(full + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let mask = 0; mask < full; mask++) {\n    if (dp[mask] === Infinity) continue;\n    let artisan = 0;\n    for (let bits = mask; bits > 0; bits &= bits - 1) artisan++;\n    for (let job = 0; job < n; job++) {\n      if (mask & (1 << job)) continue;\n      const nextMask = mask | (1 << job);\n      const candidate = dp[mask] + cost[artisan][job];\n      if (candidate < dp[nextMask]) dp[nextMask] = candidate;\n    }\n  }\n  return dp[full];\n}\n```\n\n시간 $O(2^n \\cdot n)$, 공간 $O(2^n)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 장인 번호를 따로 상태에 넣으면 상태가 n배 늘어납니다. 비트 수로 알 수 있습니다.\n- n = 1이면 `cost[0][0]`이 답입니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "dp[mask] = mask에 켜진 일들을 앞 장인들에게 나눠 준 최소 비용으로 두고, 작은 마스크부터 다음 장인에게 남은 일을 하나씩 붙여 갱신합니다.",
      ),
      keyIdea: markdown(
        "배정 순서를 장인 번호 순으로 고정하면, 상태는 '맡긴 일 집합' 하나로 충분합니다.",
      ),
      timeComplexity: "O(2^n · n)",
      spaceComplexity: "O(2^n)",
      complexityNote: "n = 12면 약 5만 번 계산으로 끝납니다.",
      pitfalls: [
        "모든 순열을 만들어 n!로 시간 초과가 납니다.",
        "다음 장인 번호를 마스크 크기가 아닌 반복 변수로 잡아 같은 장인에게 일을 두 번 맡깁니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(cost) {\n  // dp[mask]: 앞에서부터 '맡긴 일 수'만큼의 장인에게 mask에 켜진 일을 나눠 준 최소 비용.\n  // 다음 장인 번호는 mask에 켜진 비트 수와 같다.\n  const n = cost.length;\n  const full = (1 << n) - 1;\n  const dp = new Array(full + 1).fill(Infinity);\n  dp[0] = 0;\n  for (let mask = 0; mask < full; mask++) {\n    if (dp[mask] === Infinity) continue;\n    let artisan = 0;\n    for (let bits = mask; bits > 0; bits &= bits - 1) artisan++;\n    for (let job = 0; job < n; job++) {\n      if (mask & (1 << job)) continue;\n      const nextMask = mask | (1 << job);\n      const candidate = dp[mask] + cost[artisan][job];\n      if (candidate < dp[nextMask]) dp[nextMask] = candidate;\n    }\n  }\n  return dp[full];\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(cost) {\n  const n = cost.length;\n  const dp = new Array(1 << n).fill(Infinity);\n  dp[0] = 0;\n  for (let mask = 0; mask < 1 << n; mask++) {\n    if (dp[mask] === Infinity) continue;\n    let who = 0;\n    for (let m = mask; m; m &= m - 1) who++;\n    if (who === n) continue;\n    for (let job = 0; job < n; job++)\n      if (!(mask & (1 << job))) dp[mask | (1 << job)] = Math.min(dp[mask | (1 << job)], dp[mask] + cost[who][job]);\n  }\n  return dp[(1 << n) - 1];\n}\n",
  },
];
