// Lv.3 중급 문제 20개입니다. 너비 우선 탐색, 이분 탐색, 누적 합, 투 포인터, 기본 동적 계획법, 탐욕법을 다룹니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 기대값은 손으로 적었고, level-3.test.ts가 기준 풀이·모범 답안·해설 코드로 모두 다시 확인합니다.
import { buildProblems, c } from "./shared";

// 큰 입력은 식으로 만들고, 답을 식으로 알 수 있는 모양만 씁니다.
// 숨은 테스트는 DB와 브라우저(정적 데모의 PGlite)에 그대로 실리므로 크기는 2만 개 안팎으로 잡았습니다.
// 바둑판 무늬(60×60): 얼룩 칸끼리 변을 맞대지 않으므로 얼룩 수 = 칸 수의 절반 = 1,800
const checker = Array.from({ length: 60 }, (_, r) =>
  Array.from({ length: 60 }, (_, col) => ((r + col) % 2 === 0 ? "#" : ".")).join(""),
);
// 벽이 없는 50×50 통로: 가장 짧은 길은 오른쪽 49번 + 아래 49번 = 98걸음
const openHall = Array.from({ length: 50 }, () => ".".repeat(50));
// 벽이 없는 18×18 천: 길의 수는 34개 걸음 가운데 아래 17번을 고르는 수 C(34, 17) = 2,333,606,220
const openCloth = Array.from({ length: 18 }, () => ".".repeat(18));
// 모두 1인 배열
const ones = new Array<number>(20_000).fill(1);
// 0, 2, 4, …로 이어지는 정렬된 배열
const evens = Array.from({ length: 20_000 }, (_, i) => i * 2);
// 한 줄로 이어진 가지: i번 마디의 부모가 i − 1번
const chain = Array.from({ length: 20_000 }, (_, i) => i - 1);
// 1, −1, 1, −1, …
const zigzag = Array.from({ length: 20_000 }, (_, i) => (i % 2 === 0 ? 1 : -1));

export const level3Problems = buildProblems(3, [
  {
    slug: "stain-patches",
    title: "얼룩 덩어리 세기",
    tags: ["그래프", "BFS", "격자"],
    summary: "격자에서 상하좌우로 이어진 얼룩 덩어리가 몇 개인지 셉니다.",
    story:
      "천을 격자로 나누어 얼룩이 묻은 칸을 `#`, 깨끗한 칸을 `.`로 적었습니다. **상하좌우**로 맞닿은 얼룩 칸은 한 덩어리입니다. 대각선으로만 닿은 칸은 다른 덩어리입니다.\n\n얼룩 덩어리가 몇 개인지 돌려주세요.",
    inputs: ["`cloth`: 문자열 배열 (행·열 1 이상 200 이하, 각 글자는 `#` 또는 `.`)"],
    output: "얼룩 덩어리의 수",
    params: "cloth",
    fallback: "-1",
    examples: [c([["#.#", "...", "##."]], 3), c([["..", ".."]], 0)],
    hidden: [
      c([["#"]], 1),
      c([["###", "###"]], 1),
      c([["#.", ".#"]], 2),
      c([["#.#.#"]], 3),
      c([["##.", "#..", "..#"]], 2),
      c([checker], 1800),
    ],
    reread:
      "칸의 수가 아니라 **덩어리**의 수입니다. 한 덩어리 안의 칸을 여러 번 세지 않으려면, 한 칸을 찾았을 때 그 덩어리 전체를 '본 것'으로 표시해야 합니다.",
    trace:
      "`#.#` / `...` / `##.`에서 (0,0)은 이웃에 얼룩이 없어 혼자 한 덩어리, (0,2)도 혼자 한 덩어리, (2,0)과 (2,1)은 붙어 있어 한 덩어리입니다. 모두 3개입니다.",
    plan: "격자를 왼쪽 위부터 훑다가 아직 보지 않은 얼룩 칸을 만나면 덩어리 수를 1 올리고, 그 칸에서 **너비 우선 탐색(BFS)** 으로 이어진 칸을 모두 방문 표시합니다. 다음에 그 칸들을 만나면 건너뜁니다.",
    edges: [
      "대각선은 이어진 것이 아닙니다. 네 방향만 봅니다.",
      "격자 밖으로 나가는 자리를 먼저 걸러 냅니다.",
      "재귀로 풀면 큰 덩어리에서 호출이 너무 깊어질 수 있습니다. 큐나 스택을 직접 씁니다.",
    ],
    answer: `function solution(cloth) {
  const rows = cloth.length;
  const cols = cloth[0].length;
  // 방문 표시. 행마다 새 배열을 만든다.
  const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
  // 위, 아래, 왼쪽, 오른쪽으로 한 칸 움직일 때의 (행, 열) 변화량
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  let patches = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // 깨끗한 칸이거나 이미 어떤 덩어리에 넣은 칸이면 건너뛴다.
      if (cloth[r][c] !== "#" || seen[r][c]) continue;
      // 새 덩어리를 찾았다.
      patches++;
      seen[r][c] = true;
      // 큐에 시작 칸을 넣고, 이어진 칸을 차례로 꺼내며 퍼져 나간다.
      const queue = [[r, c]];
      // shift()는 매번 배열을 당기므로 느리다. 꺼낼 자리(head)만 옮긴다.
      for (let head = 0; head < queue.length; head++) {
        const [cr, cc] = queue[head];
        for (const [dr, dc] of moves) {
          const nr = cr + dr;
          const nc = cc + dc;
          // 격자 밖이면 건너뛴다.
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (cloth[nr][nc] !== "#" || seen[nr][nc]) continue;
          // 큐에 넣을 때 바로 표시해야 같은 칸이 두 번 들어가지 않는다.
          seen[nr][nc] = true;
          queue.push([nr, nc]);
        }
      }
    }
  }
  return patches;
}`,
    reference: `function solution(cloth) {
  const grid = cloth.map((row) => [...row]);
  let patches = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] !== "#") continue;
      patches++;
      const stack = [[r, c]];
      grid[r][c] = ".";
      while (stack.length) {
        const [cr, cc] = stack.pop();
        for (const [nr, nc] of [[cr - 1, cc], [cr + 1, cc], [cr, cc - 1], [cr, cc + 1]]) {
          if (grid[nr]?.[nc] === "#") {
            grid[nr][nc] = ".";
            stack.push([nr, nc]);
          }
        }
      }
    }
  }
  return patches;
}`,
    approach:
      "격자의 칸을 점으로, 맞닿은 칸 사이를 선으로 보면 그래프가 됩니다. '이어진 덩어리 세기'는 보지 않은 점에서 탐색을 시작한 횟수를 세는 것과 같습니다.",
    keyIdea:
      "새 얼룩 칸을 만날 때마다 **덩어리 전체를 방문 표시**하면, 탐색을 시작한 횟수가 곧 덩어리 수입니다.",
    time: "O(R × C)",
    space: "O(R × C)",
    note: "모든 칸은 큐에 많아야 한 번 들어가고, 칸마다 네 방향만 봅니다.",
    pitfalls: [
      "큐에서 꺼낼 때 방문 표시를 해서 같은 칸이 여러 번 들어갑니다.",
      "대각선까지 이웃으로 칩니다.",
      "`shift()`로 꺼내 큰 격자에서 느려집니다.",
    ],
  },
  {
    slug: "workshop-aisle",
    title: "공방 통로 지나기",
    tags: ["그래프", "BFS", "최단 거리"],
    summary: "벽을 피해 왼쪽 위에서 오른쪽 아래까지 가는 가장 적은 걸음 수를 구합니다.",
    story:
      "공방 바닥을 격자로 나누었습니다. `.`은 지나갈 수 있는 칸, `#`은 선반이 놓인 칸입니다. 한 걸음에 상하좌우 한 칸을 움직입니다.\n\n**왼쪽 위 칸**에서 **오른쪽 아래 칸**까지 가는 가장 적은 걸음 수를 돌려주세요. 갈 수 없으면 `-1`을 돌려줍니다. 시작 칸과 도착 칸은 언제나 `.`입니다.",
    inputs: ["`floor`: 문자열 배열 (행·열 1 이상 200 이하, 각 글자는 `.` 또는 `#`)"],
    output: "가장 적은 걸음 수. 갈 수 없으면 -1",
    params: "floor",
    fallback: "-2",
    examples: [c([["..", ".."]], 2), c([[".#", "#."]], -1)],
    hidden: [
      c([["."]], 0),
      c([["...", "##.", "..."]], 4),
      c([["..#", "#..", "#.."]], 4),
      c([[".#.", ".#.", "..."]], 4),
      c([["....", "###.", "....", ".###", "...."]], 13),
      c([openHall], 98),
    ],
    reread:
      "묻는 것은 **가장 적은** 걸음 수입니다. 모든 걸음의 비용이 1로 같을 때 최단 거리는 너비 우선 탐색으로 구합니다.",
    trace:
      "`...` / `##.` / `...`에서는 가운데 줄이 막혀 오른쪽 끝으로 돌아가야 합니다. (0,0) → (0,1) → (0,2) → (1,2) → (2,2)로 4걸음입니다.",
    plan: "BFS는 시작 칸에서 1걸음에 닿는 칸, 2걸음에 닿는 칸, … 순서로 퍼져 나갑니다. 그래서 어떤 칸에 **처음 닿았을 때의 걸음 수가 곧 최단 거리**입니다. 거리 배열을 −1로 채워 두면 방문 표시도 겸할 수 있습니다.",
    edges: [
      "시작 칸과 도착 칸이 같으면(1×1) 0걸음입니다.",
      "큐가 빌 때까지 도착하지 못하면 -1입니다.",
    ],
    answer: `function solution(floor) {
  const rows = floor.length;
  const cols = floor[0].length;
  // dist[r][c]: 시작 칸에서 (r, c)까지의 걸음 수. -1은 아직 닿지 않았다는 뜻이다.
  const dist = Array.from({ length: rows }, () => new Array(cols).fill(-1));
  dist[0][0] = 0;
  const queue = [[0, 0]];
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    // 도착 칸을 꺼냈다면 그 거리가 답이다.
    if (r === rows - 1 && c === cols - 1) return dist[r][c];
    for (const [dr, dc] of moves) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      // 선반이거나 이미 닿은 칸이면 건너뛴다.
      if (floor[nr][nc] === "#" || dist[nr][nc] !== -1) continue;
      // 지금 칸보다 한 걸음 더 간 곳이다.
      dist[nr][nc] = dist[r][c] + 1;
      queue.push([nr, nc]);
    }
  }
  // 큐가 빌 때까지 도착 칸을 꺼내지 못했다.
  return -1;
}`,
    reference: `function solution(floor) {
  const rows = floor.length;
  const cols = floor[0].length;
  const seen = new Set(["0,0"]);
  let frontier = [[0, 0]];
  for (let steps = 0; frontier.length; steps++) {
    const next = [];
    for (const [r, c] of frontier) {
      if (r === rows - 1 && c === cols - 1) return steps;
      for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
        const key = nr + "," + nc;
        if (floor[nr]?.[nc] === "." && !seen.has(key)) {
          seen.add(key);
          next.push([nr, nc]);
        }
      }
    }
    frontier = next;
  }
  return -1;
}`,
    approach:
      "걸음마다 비용이 같은 최단 거리 문제는 BFS입니다. 깊이 우선 탐색은 먼저 찾은 길이 가장 짧다는 보장이 없습니다.",
    keyIdea: "BFS에서는 어떤 칸에 **처음 닿은 순간**의 걸음 수가 최단 거리입니다.",
    time: "O(R × C)",
    space: "O(R × C)",
    note: "칸마다 한 번씩만 큐에 들어갑니다.",
    pitfalls: [
      "깊이 우선 탐색으로 처음 찾은 길의 길이를 돌려줍니다.",
      "지나온 칸 수(걸음 수 + 1)를 돌려줍니다.",
    ],
  },
  {
    slug: "equal-cuts",
    title: "같은 길이로 가장 길게 자르기",
    tags: ["이분 탐색", "매개 변수 탐색"],
    summary: "실을 잘라 같은 길이의 조각 k개를 만들 때 가장 긴 조각 길이를 구합니다.",
    story:
      "길이가 제각각인 실에서 **길이가 같은 조각 `k`개**를 잘라 내려고 합니다. 조각의 길이는 정수이고, 남는 자투리는 버립니다. 실을 이어 붙일 수는 없습니다.\n\n만들 수 있는 조각의 **가장 긴 길이**를 돌려주세요. 길이 1짜리로도 `k`개를 만들 수 없으면 0을 돌려줍니다.",
    inputs: [
      "`threads`: 실 길이 배열 (1개 이상 10,000개 이하, 각 값은 1 이상 1,000,000,000 이하)",
      "`k`: 필요한 조각 수 (1 이상 1,000,000 이하)",
    ],
    output: "조각의 가장 긴 길이. 만들 수 없으면 0",
    params: "threads, k",
    fallback: "-1",
    examples: [c([[10, 7], 3], 5), c([[5, 5, 5], 3], 5)],
    hidden: [
      c([[1], 2], 0),
      c([[100], 4], 25),
      c([[9, 9, 9], 4], 4),
      c([[8, 3, 2], 5], 2),
      c([[1, 1, 1], 3], 1),
      c([[1_000_000_000], 3], 333_333_333),
    ],
    reread:
      "조각 길이를 L로 정하면, 실 하나에서 `Math.floor(길이 / L)`개가 나옵니다. 모두 더해 `k` 이상이면 L은 '가능한 길이'입니다. 가능한 길이 가운데 가장 큰 것을 찾습니다.",
    trace:
      "`[10, 7]`, k = 3. L = 5이면 2 + 1 = 3개로 가능합니다. L = 6이면 1 + 1 = 2개로 모자랍니다. 답은 5입니다.",
    plan: "L이 커질수록 조각 수는 줄어들기만 합니다. 그래서 '가능'과 '불가능'이 어느 한 지점에서 갈립니다. 이런 모양은 **답을 이분 탐색**으로 찾습니다. 가운데 값이 가능하면 더 긴 쪽을, 불가능하면 더 짧은 쪽을 봅니다.",
    edges: [
      "길이 1부터 가장 긴 실의 길이까지가 탐색 범위입니다.",
      "가능한 길이가 하나도 없으면 0입니다.",
      "길이가 10억까지라 1씩 늘려 보면 시간 초과가 납니다.",
    ],
    answer: `function solution(threads, k) {
  // 조각 길이를 length로 정했을 때 k개 이상 나오는가?
  const enough = (length) => {
    let pieces = 0;
    for (const thread of threads) pieces += Math.floor(thread / length);
    return pieces >= k;
  };
  // 답의 후보 범위: 1 ~ 가장 긴 실
  let low = 1;
  let high = Math.max(...threads);
  // 지금까지 찾은 가능한 길이 가운데 가장 큰 값. 없으면 0이다.
  let best = 0;
  while (low <= high) {
    // 범위의 가운데 값을 시험해 본다.
    const mid = Math.floor((low + high) / 2);
    if (enough(mid)) {
      // 가능하다. 기록해 두고 더 긴 길이를 시도한다.
      best = mid;
      low = mid + 1;
    } else {
      // 모자란다. 더 짧아야 한다.
      high = mid - 1;
    }
  }
  return best;
}`,
    reference: `function solution(threads, k) {
  const count = (length) => threads.reduce((sum, thread) => sum + Math.floor(thread / length), 0);
  let ok = 0;
  let bad = Math.max(...threads) + 1;
  while (bad - ok > 1) {
    const mid = ok + Math.floor((bad - ok) / 2);
    if (count(mid) >= k) ok = mid;
    else bad = mid;
  }
  return ok;
}`,
    approach:
      "'조건을 만족하는 가장 큰 값'을 묻고, 값이 커질수록 조건이 한 방향으로만 바뀌면 답 자체를 이분 탐색합니다. 이를 매개 변수 탐색이라고 부릅니다.",
    keyIdea:
      "'길이 L로 k개를 만들 수 있는가'라는 예·아니요 질문으로 바꾸면, 답은 예가 아니요로 바뀌는 경계입니다.",
    time: "O(n log M)",
    space: "O(1)",
    note: "M은 가장 긴 실의 길이입니다. 범위를 절반씩 줄이며(log M번) 그때마다 실 n개를 훑습니다.",
    pitfalls: [
      "길이를 1부터 하나씩 늘려 보아 시간 초과가 납니다.",
      "`low < high`와 `mid` 갱신을 섞어 써서 반복이 끝나지 않습니다.",
      "탐색 범위를 0부터 잡아 0으로 나눕니다.",
    ],
  },
  {
    slug: "stair-weave",
    title: "계단 무늬 짜는 방법",
    tags: ["동적 계획법"],
    summary: "한 번에 1·2·3줄씩 올려 n줄을 짜는 방법의 수를 구합니다.",
    story:
      "계단 무늬는 한 번에 **1줄, 2줄, 3줄** 가운데 하나를 골라 올려 짭니다. 정확히 `n`줄을 채우는 방법이 몇 가지인지 궁금합니다. 고른 순서가 다르면 다른 방법입니다.\n\n방법의 수를 1,000,000,007로 나눈 나머지를 돌려주세요.",
    inputs: ["`n`: 줄 수 (1 이상 100,000 이하)"],
    output: "방법의 수를 1,000,000,007로 나눈 나머지",
    params: "n",
    fallback: "0",
    examples: [c([3], 4), c([4], 7)],
    hidden: [
      c([1], 1),
      c([2], 2),
      c([5], 13),
      c([10], 274),
      c([20], 121415),
      c([40], 837527568),
      c([100_000], 111787461),
    ],
    reread: "n = 3이면 1+1+1, 1+2, 2+1, 3으로 네 가지입니다. 순서가 다르면 따로 셉니다.",
    trace:
      "n줄을 채우는 마지막 한 번은 1줄, 2줄, 3줄 중 하나입니다. 그래서 `방법(n) = 방법(n−1) + 방법(n−2) + 방법(n−3)`입니다. 방법(1) = 1, 방법(2) = 2, 방법(3) = 4이므로 방법(4) = 4 + 2 + 1 = 7입니다.",
    plan: "작은 문제의 답을 표에 적어 두고 큰 문제의 답을 만드는 **동적 계획법**입니다. 재귀로 그대로 옮기면 같은 계산을 수없이 되풀이하므로, 1부터 n까지 차례로 채웁니다. 숫자가 금방 커지므로 더할 때마다 나머지를 구합니다.",
    edges: [
      "`방법(0) = 1`(아무것도 올리지 않는 한 가지)로 두면 식이 깔끔해집니다.",
      "마지막에 한 번만 나머지를 구하면 그 전에 숫자가 너무 커져 정확하지 않습니다.",
    ],
    answer: `function solution(n) {
  const MOD = 1_000_000_007;
  // ways[i]: 정확히 i줄을 채우는 방법의 수
  const ways = new Array(n + 1).fill(0);
  // 0줄은 "아무것도 하지 않는" 한 가지 방법이 있다.
  ways[0] = 1;
  for (let i = 1; i <= n; i++) {
    // 마지막에 1줄을 올린 경우
    ways[i] = ways[i - 1];
    // 마지막에 2줄을 올린 경우(2줄 이상일 때만)
    if (i >= 2) ways[i] += ways[i - 2];
    // 마지막에 3줄을 올린 경우
    if (i >= 3) ways[i] += ways[i - 3];
    // 더할 때마다 나머지를 구해 숫자가 커지지 않게 한다.
    ways[i] %= MOD;
  }
  return ways[n];
}`,
    reference: `function solution(n) {
  let [a, b, c] = [0, 0, 1];
  for (let i = 0; i < n; i++) [a, b, c] = [b, c, (a + b + c) % 1000000007];
  return c;
}`,
    approach:
      "'마지막 한 걸음이 무엇이었나'로 경우를 나누면 큰 문제가 작은 문제의 합이 됩니다. 이 관계식(점화식)을 세우는 것이 동적 계획법의 절반입니다.",
    keyIdea: "`ways[i] = ways[i−1] + ways[i−2] + ways[i−3]`. 마지막에 올린 줄 수로 나눕니다.",
    time: "O(n)",
    space: "O(n)",
    note: "칸 n개를 한 번씩 채웁니다. 직전 세 값만 있으면 되므로 변수 세 개로 줄일 수도 있습니다.",
    pitfalls: [
      "재귀를 그대로 써서 같은 값을 되풀이 계산합니다(n이 30만 넘어도 느려짐).",
      "나머지를 마지막에만 구합니다.",
    ],
  },
  {
    slug: "range-sums",
    title: "구간 길이 묻기",
    tags: ["누적 합"],
    summary: "여러 구간의 합을 누적 합으로 빠르게 답합니다.",
    story:
      "실이 한 줄로 걸려 있고, 손님이 '몇 번부터 몇 번까지 다 사면 길이가 얼마냐'고 여러 번 묻습니다.\n\n질문 `[l, r]`마다 `l`번부터 `r`번까지(양 끝 포함)의 길이 합을 구해, 질문 순서대로 담은 배열을 돌려주세요.",
    inputs: [
      "`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 10,000 이하)",
      "`queries`: `[l, r]` 배열 (0개 이상 50개 이하, 0 ≤ l ≤ r < 배열 길이)",
    ],
    output: "질문마다의 구간 합 배열",
    params: "lengths, queries",
    fallback: "[-1]",
    examples: [
      c(
        [
          [1, 2, 3, 4],
          [
            [0, 3],
            [1, 2],
          ],
        ],
        [10, 5],
      ),
      c([[5], [[0, 0]]], [5]),
    ],
    hidden: [
      c([[1, 1, 1], []], []),
      c(
        [
          [3, 1, 4, 1, 5],
          [
            [0, 0],
            [4, 4],
            [0, 4],
          ],
        ],
        [3, 5, 14],
      ),
      c(
        [
          [2, 2, 2, 2],
          [
            [1, 3],
            [0, 1],
            [2, 2],
          ],
        ],
        [6, 4, 2],
      ),
      c(
        [
          [10, 20],
          [
            [0, 1],
            [1, 1],
            [0, 0],
          ],
        ],
        [30, 20, 10],
      ),
      c(
        [
          ones,
          [
            [0, 19_999],
            [500, 999],
          ],
        ],
        [20_000, 500],
      ),
    ],
    reread:
      "질문마다 구간을 처음부터 더하면 질문이 많을 때 느립니다. **미리 한 번** 계산해 두고 질문에는 바로 답하고 싶습니다.",
    trace:
      "`[1, 2, 3, 4]`의 누적 합을 앞에 0을 하나 두고 만들면 `[0, 1, 3, 6, 10]`입니다. 1번부터 2번까지의 합은 `누적[3] − 누적[1] = 6 − 1 = 5`입니다.",
    plan: "`prefix[i]`를 '앞에서 i개를 더한 값'으로 둡니다. 그러면 `l`번부터 `r`번까지의 합은 `prefix[r + 1] − prefix[l]`입니다. 앞에 0을 하나 두면 `l = 0`일 때도 같은 식으로 계산됩니다.",
    edges: ["`prefix`의 길이는 배열 길이 + 1입니다.", "양 끝을 포함하므로 `r + 1`을 씁니다."],
    answer: `function solution(lengths, queries) {
  // prefix[i]: 앞에서 i개(0번 ~ i-1번)를 더한 값. prefix[0]은 0이다.
  const prefix = new Array(lengths.length + 1).fill(0);
  for (let i = 0; i < lengths.length; i++) {
    prefix[i + 1] = prefix[i] + lengths[i];
  }
  // l번부터 r번까지의 합 = (0번 ~ r번의 합) - (0번 ~ l-1번의 합)
  return queries.map(([l, r]) => prefix[r + 1] - prefix[l]);
}`,
    reference: `function solution(lengths, queries) {
  return queries.map(([l, r]) => {
    let sum = 0;
    for (let i = l; i <= r; i++) sum += lengths[i];
    return sum;
  });
}`,
    approach:
      "같은 배열에 구간 합을 여러 번 물으면 누적 합을 떠올립니다. 준비에 O(n), 질문 하나에 O(1)입니다.",
    keyIdea: "구간 합은 누적 합 두 개의 **차**입니다. `prefix[r + 1] − prefix[l]`.",
    time: "O(n + q)",
    space: "O(n)",
    note: "누적 합을 한 번 만들고(n), 질문 q개에 각각 뺄셈 한 번으로 답합니다.",
    pitfalls: [
      "`prefix[r] − prefix[l]`로 써서 r번 값을 빠뜨립니다.",
      "앞에 0을 두지 않아 `l = 0`에서 `prefix[-1]`을 읽습니다.",
    ],
  },
  {
    slug: "shortest-cover",
    title: "목표 길이를 채우는 가장 짧은 구간",
    tags: ["투 포인터", "슬라이딩 윈도우"],
    summary: "합이 목표 이상이 되는 가장 짧은 이어진 구간의 길이를 구합니다.",
    story:
      "한 줄로 걸린 실에서 **이웃한 실 몇 가닥**을 집어 길이 합이 `target` 이상이 되게 하려고 합니다. 되도록 적은 가닥만 집고 싶습니다.\n\n합이 `target` 이상인 가장 짧은 구간의 가닥 수를 돌려주세요. 전부 집어도 모자라면 0을 돌려줍니다.",
    inputs: [
      "`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 10,000 이하)",
      "`target`: 목표 길이 (1 이상 1,000,000,000 이하)",
    ],
    output: "가장 짧은 구간의 가닥 수. 없으면 0",
    params: "lengths, target",
    fallback: "-1",
    examples: [c([[2, 3, 1, 2, 4, 3], 7], 2), c([[1, 1, 1], 5], 0)],
    hidden: [
      c([[7], 7], 1),
      c([[1, 2, 3, 4, 5], 15], 5),
      c([[1, 2, 3, 4, 5], 11], 3),
      c([[5, 1, 1, 1, 5], 6], 2),
      c([[1, 1, 1, 1], 4], 4),
      c([ones, 20_000], 20_000),
      c([ones, 20_001], 0),
    ],
    reread:
      "창의 길이가 정해져 있지 않습니다. 합이 모자라면 창을 늘리고, 충분하면 줄여 보는 **늘었다 줄었다 하는 창**입니다.",
    trace:
      "`[2, 3, 1, 2, 4, 3]`, target 7. 오른쪽 끝을 늘려 2+3+1+2 = 8이 되면 충분합니다(길이 4). 왼쪽을 줄여 3+1+2 = 6이 되면 모자라므로 다시 늘립니다. 이렇게 가다 보면 4+3 = 7(길이 2)을 만납니다.",
    plan: "모든 값이 양수라서 창을 늘리면 합이 커지고 줄이면 작아집니다. 오른쪽 끝을 한 칸씩 늘리면서, 합이 `target` 이상인 동안 왼쪽 끝을 줄이며 길이를 기록합니다. 두 끝 모두 앞으로만 가므로 전체가 O(n)입니다.",
    edges: [
      "조건을 만족하는 구간이 없으면 0입니다.",
      "값이 모두 양수라는 조건이 있어야 이 방법이 맞습니다.",
    ],
    answer: `function solution(lengths, target) {
  // 아직 찾지 못했다는 뜻으로 아주 큰 값을 넣어 둔다.
  let best = Infinity;
  // 창의 왼쪽 끝과 창 안의 합
  let left = 0;
  let sum = 0;
  // 창의 오른쪽 끝을 한 칸씩 늘린다.
  for (let right = 0; right < lengths.length; right++) {
    sum += lengths[right];
    // 합이 충분한 동안, 길이를 기록하고 왼쪽을 줄여 더 짧게 만들어 본다.
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= lengths[left];
      left++;
    }
  }
  // 한 번도 기록하지 못했다면 0을 돌려준다.
  return best === Infinity ? 0 : best;
}`,
    reference: `function solution(lengths, target) {
  const prefix = [0];
  for (const length of lengths) prefix.push(prefix[prefix.length - 1] + length);
  let best = 0;
  for (let start = 0; start < lengths.length; start++) {
    let low = start + 1;
    let high = lengths.length;
    let end = -1;
    while (low <= high) {
      const mid = (low + high) >> 1;
      if (prefix[mid] - prefix[start] >= target) {
        end = mid;
        high = mid - 1;
      } else low = mid + 1;
    }
    if (end !== -1 && (best === 0 || end - start < best)) best = end - start;
  }
  return best;
}`,
    approach:
      "길이가 변하는 창을 다루는 투 포인터 문제입니다. 오른쪽 끝이 창을 넓히고, 왼쪽 끝이 조건이 깨질 때까지 좁힙니다.",
    keyIdea:
      "두 끝이 **앞으로만** 움직이므로 반복문이 두 겹이어도 전체 이동은 2n번을 넘지 않습니다.",
    time: "O(n)",
    space: "O(1)",
    note: "오른쪽 끝이 n번, 왼쪽 끝도 많아야 n번 움직입니다.",
    pitfalls: [
      "모든 시작점에서 끝까지 더해 보아 O(n²)이 됩니다.",
      "`if`로 한 번만 줄여서 더 짧은 구간을 놓칩니다(`while`이어야 함).",
    ],
  },
  {
    slug: "loom-bookings",
    title: "베틀 예약 겹침",
    tags: ["정렬", "스위핑"],
    summary: "예약 시간이 가장 많이 겹칠 때 필요한 베틀 수를 구합니다.",
    story:
      "베틀 사용 예약이 `[시작, 끝]`으로 들어왔습니다. 끝나는 시각에는 이미 자리를 비운 것으로 봅니다(끝 시각과 같은 시각에 시작하는 예약과 겹치지 않음).\n\n모든 예약을 받으려면 베틀이 **적어도 몇 대** 필요한지 돌려주세요.",
    inputs: [
      "`bookings`: `[시작, 끝]` 배열 (0개 이상 100,000개 이하, 0 ≤ 시작 < 끝 ≤ 1,000,000,000)",
    ],
    output: "동시에 겹치는 예약 수의 최댓값",
    params: "bookings",
    fallback: "-1",
    examples: [
      c(
        [
          [
            [1, 4],
            [2, 5],
            [7, 9],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [1, 2],
            [2, 3],
          ],
        ],
        1,
      ),
    ],
    hidden: [
      c([[]], 0),
      c([[[0, 10]]], 1),
      c(
        [
          [
            [1, 5],
            [1, 5],
            [1, 5],
          ],
        ],
        3,
      ),
      c(
        [
          [
            [1, 10],
            [2, 3],
            [4, 5],
            [6, 7],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [1, 3],
            [2, 4],
            [3, 5],
            [4, 6],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [5, 6],
            [1, 2],
            [3, 4],
          ],
        ],
        1,
      ),
    ],
    reread: "필요한 베틀 수는 **어느 한 순간에 동시에 진행 중인 예약 수의 최댓값**입니다.",
    trace:
      "`[1,4], [2,5], [7,9]`. 시각 1에 한 대, 시각 2에 두 대를 쓰고, 4와 5에 차례로 비워진 뒤 7에 다시 한 대를 씁니다. 가장 많을 때는 2대입니다.",
    plan: "시작 시각과 끝 시각을 따로 정렬합니다. 시각이 이른 사건부터 처리하면서 시작이면 +1, 끝이면 −1 합니다. 같은 시각이면 **끝을 먼저** 처리해야 맞닿은 예약이 겹치지 않습니다.",
    edges: ["끝 시각과 시작 시각이 같으면 겹치지 않습니다.", "예약이 없으면 0입니다."],
    answer: `function solution(bookings) {
  // 시작 시각과 끝 시각을 따로 꺼내 오름차순으로 정렬한다.
  const starts = bookings.map((booking) => booking[0]).sort((a, b) => a - b);
  const ends = bookings.map((booking) => booking[1]).sort((a, b) => a - b);
  let using = 0; // 지금 쓰고 있는 베틀 수
  let most = 0; // 가장 많았을 때
  let e = 0; // 다음에 끝날 예약의 자리
  for (const start of starts) {
    // 이 예약이 시작하기 전에(또는 같은 시각에) 끝난 예약은 자리를 비운다.
    while (ends[e] <= start) {
      using--;
      e++;
    }
    // 이 예약이 베틀 한 대를 차지한다.
    using++;
    if (using > most) most = using;
  }
  return most;
}`,
    reference: `function solution(bookings) {
  const events = [];
  for (const [start, end] of bookings) events.push([start, 1], [end, -1]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let using = 0;
  let most = 0;
  for (const [, change] of events) {
    using += change;
    most = Math.max(most, using);
  }
  return most;
}`,
    approach:
      "구간이 겹치는 정도를 묻는 문제는 구간을 '시작 사건'과 '끝 사건'으로 쪼개 시간순으로 훑습니다. 이를 스위핑이라고 합니다.",
    keyIdea: "시간순으로 시작은 +1, 끝은 −1. 그 합의 최댓값이 답입니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "정렬이 n log n이고, 그 뒤로는 두 배열을 한 번씩 훑습니다.",
    pitfalls: [
      "같은 시각의 시작을 끝보다 먼저 처리해 맞닿은 예약을 겹친다고 봅니다.",
      "모든 쌍을 비교해 O(n²)이 됩니다.",
    ],
  },
  {
    slug: "merge-orders",
    title: "주문 기간 합치기",
    tags: ["정렬", "구간"],
    summary: "겹치거나 맞닿은 기간을 합쳐 덩어리 수와 전체 길이를 구합니다.",
    story:
      "주문마다 작업 기간이 `[시작일, 끝일]`로 적혀 있습니다. 시작일은 포함하고 끝일은 포함하지 않습니다. 기간이 **겹치거나 맞닿으면** 하나의 연속 작업으로 봅니다.\n\n합친 뒤의 **연속 작업 수**와 **작업일 수의 합**을 `[작업 수, 날 수]`로 돌려주세요.",
    inputs: [
      "`orders`: `[시작일, 끝일]` 배열 (0개 이상 10,000개 이하, 0 ≤ 시작일 < 끝일 ≤ 10,000)",
    ],
    output: "`[합친 뒤의 구간 수, 구간 길이의 합]`",
    params: "orders",
    fallback: "[]",
    examples: [
      c(
        [
          [
            [1, 3],
            [2, 6],
            [8, 10],
          ],
        ],
        [2, 7],
      ),
      c(
        [
          [
            [1, 4],
            [4, 5],
          ],
        ],
        [1, 4],
      ),
    ],
    hidden: [
      c([[]], [0, 0]),
      c([[[5, 7]]], [1, 2]),
      c(
        [
          [
            [1, 10],
            [2, 3],
          ],
        ],
        [1, 9],
      ),
      c(
        [
          [
            [6, 8],
            [1, 2],
            [2, 4],
          ],
        ],
        [2, 5],
      ),
      c(
        [
          [
            [1, 2],
            [3, 4],
            [5, 6],
          ],
        ],
        [3, 3],
      ),
      c(
        [
          [
            [1, 5],
            [2, 3],
            [4, 9],
            [10, 11],
          ],
        ],
        [2, 9],
      ),
    ],
    reread: "입력은 정렬되어 있지 않습니다. 그리고 맞닿은 기간(`[1,4]`와 `[4,5]`)도 합칩니다.",
    trace:
      "`[1,3], [2,6], [8,10]`을 시작일로 정렬하면 그대로입니다. `[1,3]`과 `[2,6]`은 겹치므로 `[1,6]`이 됩니다. `[8,10]`은 6보다 뒤에서 시작하므로 새 구간입니다. 구간 2개, 길이는 5 + 2 = 7입니다.",
    plan: "시작일로 정렬하면 합쳐질 기간은 반드시 이웃하게 됩니다. '지금 합치는 중인 구간'을 들고 다니며, 다음 기간의 시작이 그 끝 이하이면 끝을 늘리고, 아니면 지금 구간을 마무리하고 새로 시작합니다.",
    edges: [
      "안에 완전히 들어가는 기간(`[1,10]` 안의 `[2,3]`)은 끝을 줄이면 안 됩니다. 더 큰 끝을 씁니다.",
      "마지막 구간을 빠뜨리지 않습니다.",
    ],
    answer: `function solution(orders) {
  if (orders.length === 0) return [0, 0];
  // 시작일이 이른 순서로 정렬한다. 원래 배열은 건드리지 않는다.
  const sorted = [...orders].sort((a, b) => a[0] - b[0]);
  let count = 0;
  let total = 0;
  // 지금 합치는 중인 구간
  let [start, end] = sorted[0];
  for (let i = 1; i < sorted.length; i++) {
    const [s, e] = sorted[i];
    if (s <= end) {
      // 겹치거나 맞닿는다. 끝을 더 먼 쪽으로 늘린다.
      end = Math.max(end, e);
    } else {
      // 떨어져 있다. 지금 구간을 마무리하고 새 구간을 시작한다.
      count++;
      total += end - start;
      start = s;
      end = e;
    }
  }
  // 마지막으로 들고 있던 구간을 더한다.
  return [count + 1, total + end - start];
}`,
    reference: `function solution(orders) {
  const busy = new Array(10001).fill(false);
  for (const [start, end] of orders) busy.fill(true, start, end);
  let count = 0;
  let total = 0;
  for (let day = 0; day <= 10000; day++) {
    if (!busy[day]) continue;
    total++;
    if (day === 0 || !busy[day - 1]) count++;
  }
  return [count, total];
}`,
    approach:
      "구간을 합치는 문제는 먼저 시작점으로 정렬합니다. 정렬하고 나면 '바로 앞 구간과 합칠 수 있는가'만 보면 됩니다.",
    keyIdea: "정렬 뒤에는 `다음 시작 ≤ 지금 끝`이면 합치고, 끝은 `Math.max`로 늘립니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "정렬에 n log n, 합치는 데 n이 듭니다.",
    pitfalls: [
      "끝을 `e`로 덮어써서 안에 든 짧은 기간 때문에 구간이 줄어듭니다.",
      "정렬하지 않고 이웃끼리만 비교합니다.",
      "마지막 구간을 세지 않습니다.",
    ],
  },
  {
    slug: "skein-change",
    title: "가장 적은 타래로 맞추기",
    tags: ["동적 계획법"],
    summary:
      "정해진 길이의 타래만으로 목표 길이를 정확히 맞출 때 필요한 가장 적은 타래 수를 구합니다.",
    story:
      "실은 정해진 길이의 타래로만 팝니다. 타래 종류마다 수량은 넉넉합니다.\n\n타래를 이어 길이를 **정확히** `target`으로 맞출 때 필요한 **가장 적은 타래 수**를 돌려주세요. 맞출 수 없으면 `-1`을 돌려줍니다.",
    inputs: [
      "`skeins`: 타래 길이 배열 (1개 이상 50개 이하, 각 값은 1 이상 10,000 이하, 서로 다름)",
      "`target`: 목표 길이 (0 이상 10,000 이하)",
    ],
    output: "가장 적은 타래 수. 맞출 수 없으면 -1",
    params: "skeins, target",
    fallback: "-2",
    examples: [c([[1, 5, 10], 18], 5), c([[4, 7], 5], -1)],
    hidden: [
      c([[3], 0], 0),
      c([[2], 7], -1),
      c([[1, 3, 4], 6], 2),
      c([[5, 2], 11], 4),
      c([[7, 3, 2], 14], 2),
      c([[1], 10_000], 10_000),
    ],
    reread:
      "'큰 타래부터 쓰기'가 늘 맞지는 않습니다. `[1, 3, 4]`로 6을 만들 때 4부터 쓰면 4+1+1로 3개지만, 3+3이면 2개입니다.",
    trace:
      "`[1, 3, 4]`, target 6. 길이 0은 0개. 길이 1은 1개, 2는 2개, 3은 1개(3), 4는 1개(4), 5는 2개(4+1), 6은 `min(길이 5의 답, 길이 3의 답, 길이 2의 답) + 1 = min(2, 1, 2) + 1 = 2`입니다.",
    plan: "`best[x]`를 '길이 x를 맞추는 가장 적은 타래 수'로 둡니다. 마지막에 쓴 타래가 s라면 그 전까지는 길이 `x − s`를 맞춘 것이므로, `best[x] = min(best[x − s]) + 1`입니다. 길이 1부터 target까지 차례로 채웁니다.",
    edges: [
      "target이 0이면 타래 0개입니다.",
      "맞출 수 없는 길이는 `Infinity`로 두고, 마지막에 -1로 바꿉니다.",
    ],
    answer: `function solution(skeins, target) {
  // best[x]: 길이 x를 정확히 맞추는 가장 적은 타래 수. 못 맞추면 Infinity
  const best = new Array(target + 1).fill(Infinity);
  // 길이 0은 타래 없이 맞춘다.
  best[0] = 0;
  for (let x = 1; x <= target; x++) {
    for (const skein of skeins) {
      // 마지막에 이 타래를 썼다면, 그 전에는 길이 x - skein을 맞췄어야 한다.
      if (skein <= x && best[x - skein] + 1 < best[x]) {
        best[x] = best[x - skein] + 1;
      }
    }
  }
  // Infinity + 1도 Infinity라서, 못 맞추는 길이는 끝까지 Infinity로 남는다.
  return best[target] === Infinity ? -1 : best[target];
}`,
    reference: `function solution(skeins, target) {
  const seen = new Uint8Array(target + 1);
  seen[0] = 1;
  let frontier = [0];
  for (let count = 0; frontier.length; count++) {
    const next = [];
    for (const length of frontier) {
      if (length === target) return count;
      for (const skein of skeins) {
        const sum = length + skein;
        if (sum <= target && !seen[sum]) {
          seen[sum] = 1;
          next.push(sum);
        }
      }
    }
    frontier = next;
  }
  return -1;
}`,
    approach:
      "탐욕법(큰 것부터)이 통하지 않는 '가장 적은 개수' 문제입니다. 모든 길이에 대해 답을 차례로 쌓아 올리는 동적 계획법을 씁니다.",
    keyIdea: "`best[x] = min(best[x − s]) + 1`. 마지막에 쓴 타래로 경우를 나눕니다.",
    time: "O(target × k)",
    space: "O(target)",
    note: "길이마다 타래 종류 k가지를 모두 시도합니다.",
    pitfalls: [
      "큰 타래부터 쓰는 탐욕법으로 풀어 `[1, 3, 4]`, 6에서 3을 돌려줍니다.",
      "못 맞추는 경우를 0으로 두어 '0개로 맞춤'과 헷갈립니다.",
    ],
  },
  {
    slug: "next-longer",
    title: "다음으로 더 긴 실",
    tags: ["스택", "단조 스택"],
    summary: "실마다 오른쪽에서 처음 만나는 더 긴 실의 길이를 구합니다.",
    story:
      "실이 한 줄로 걸려 있습니다. 실마다 **오른쪽으로 가면서 처음 만나는, 자기보다 긴 실**의 길이를 적어 두려고 합니다. 그런 실이 없으면 `-1`을 적습니다.\n\n실마다의 답을 순서대로 담은 배열을 돌려주세요.",
    inputs: ["`lengths`: 실 길이 배열 (1개 이상 100개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "실마다 오른쪽의 첫 더 긴 실의 길이(없으면 -1)",
    params: "lengths",
    fallback: "[]",
    examples: [c([[2, 5, 3, 7]], [5, 7, 7, -1]), c([[4, 3, 2]], [-1, -1, -1])],
    hidden: [
      c([[1]], [-1]),
      c([[1, 2, 3]], [2, 3, -1]),
      c([[3, 3, 4]], [4, 4, -1]),
      c([[5, 1, 2, 6, 0]], [6, 2, 6, -1, -1]),
      c([[2, 2, 2]], [-1, -1, -1]),
    ],
    reread:
      "'더 긴'이므로 같은 길이는 답이 아닙니다. 그리고 가장 긴 것이 아니라 **처음 만나는** 것입니다.",
    trace:
      "`[2, 5, 3, 7]`. 2는 바로 옆 5를 만납니다. 5는 3을 지나 7을 만납니다. 3은 7을 만납니다. 7은 오른쪽에 없으므로 -1입니다.",
    plan: "'아직 답을 찾지 못한 실'의 자리를 스택에 쌓아 둡니다. 새 실을 볼 때, 스택 맨 위의 실보다 길면 그 실의 답이 바로 지금 실입니다. 답을 찾은 실은 꺼내고, 지금 실을 쌓습니다. 스택 안은 늘 길이가 줄어드는 순서가 되므로 **단조 스택**이라고 부릅니다.",
    edges: ["끝까지 스택에 남은 실은 답이 -1입니다.", "같은 길이는 꺼내지 않습니다(`<`로 비교)."],
    answer: `function solution(lengths) {
  // 처음에는 모두 "없음"(-1)으로 채워 둔다.
  const answer = new Array(lengths.length).fill(-1);
  // 아직 더 긴 실을 만나지 못한 실의 자리 번호를 쌓는다.
  const waiting = [];
  for (let i = 0; i < lengths.length; i++) {
    // 기다리던 실 가운데 지금 실보다 짧은 것은 답을 찾았다.
    while (waiting.length > 0 && lengths[waiting[waiting.length - 1]] < lengths[i]) {
      // pop은 맨 위의 자리 번호를 꺼내 돌려준다.
      answer[waiting.pop()] = lengths[i];
    }
    // 지금 실도 자기보다 긴 실을 기다리기 시작한다.
    waiting.push(i);
  }
  return answer;
}`,
    reference: `function solution(lengths) {
  return lengths.map((length, i) => {
    for (let j = i + 1; j < lengths.length; j++) {
      if (lengths[j] > length) return lengths[j];
    }
    return -1;
  });
}`,
    approach:
      "실마다 오른쪽을 훑으면 O(n²)입니다. '답을 기다리는 것들'을 스택에 모아 두면, 새 값 하나가 여러 실의 답을 한꺼번에 정해 줍니다.",
    keyIdea: "스택에는 값이 아니라 **자리 번호**를 쌓습니다. 그래야 답을 적을 칸을 알 수 있습니다.",
    time: "O(n)",
    space: "O(n)",
    note: "모든 자리는 스택에 한 번 들어가고 많아야 한 번 나옵니다.",
    pitfalls: [
      "`<=`로 비교해 같은 길이를 '더 긴 실'로 칩니다.",
      "스택에 길이를 쌓아 어느 칸의 답인지 알 수 없게 됩니다.",
    ],
  },
  {
    slug: "kth-spool",
    title: "k번째로 긴 실패",
    tags: ["정렬"],
    summary: "길이가 긴 순서로 k번째인 값을 찾습니다.",
    story:
      "실패를 남은 길이가 긴 순서로 줄 세웠을 때 **`k`번째**에 오는 실패의 길이가 궁금합니다. 길이가 같은 실패도 저마다 한 자리를 차지합니다.\n\n`k`번째로 긴 길이를 돌려주세요.",
    inputs: [
      "`spools`: 길이 배열 (1개 이상 10,000개 이하, 각 값은 1 이상 1,000,000 이하)",
      "`k`: 순위 (1 이상, 배열 길이 이하)",
    ],
    output: "`k`번째로 큰 값",
    params: "spools, k",
    fallback: "0",
    examples: [c([[3, 9, 4, 7], 2], 7), c([[5, 5, 5], 3], 5)],
    hidden: [
      c([[1], 1], 1),
      c([[2, 1], 2], 1),
      c([[4, 4, 3, 3], 3], 3),
      c([[10, 20, 30, 40, 50], 5], 10),
      c([[8, 1, 6, 3, 7], 1], 8),
    ],
    reread: "같은 값도 따로 셉니다. `[4, 4, 3, 3]`의 3번째는 3입니다. 순위는 1부터 셉니다.",
    trace: "`[3, 9, 4, 7]`을 긴 순서로 놓으면 9, 7, 4, 3입니다. 2번째는 7입니다.",
    plan: "내림차순으로 정렬하면 `k`번째 값은 자리 번호 `k − 1`에 있습니다. 숫자 정렬에는 반드시 비교 함수를 줍니다.",
    edges: [
      "순위는 1부터, 자리 번호는 0부터입니다.",
      "`sort()`에 비교 함수를 주지 않으면 숫자를 글자처럼 정렬합니다.",
    ],
    answer: `function solution(spools, k) {
  // 복사본을 큰 값이 앞에 오도록 정렬한다. b - a가 양수면 b가 앞에 온다.
  const sorted = [...spools].sort((a, b) => b - a);
  // k번째는 자리 번호 k - 1이다.
  return sorted[k - 1];
}`,
    reference: `function solution(spools, k) {
  const rest = [...spools];
  let picked = 0;
  for (let round = 0; round < k; round++) {
    let at = 0;
    for (let i = 1; i < rest.length; i++) if (rest[i] > rest[at]) at = i;
    picked = rest[at];
    rest.splice(at, 1);
  }
  return picked;
}`,
    approach:
      "순위를 묻는 문제는 정렬이 가장 간단합니다. 더 큰 입력에서는 힙이나 빠른 선택(quickselect)으로 줄일 수 있습니다.",
    keyIdea: "내림차순 정렬 뒤 `[k − 1]`번 자리가 답입니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "정렬에 n log n, 복사본에 n칸을 씁니다.",
    pitfalls: [
      "`sort()`만 불러 `[10, 9, 100]`이 `[10, 100, 9]`로 정렬됩니다.",
      "`sorted[k]`를 돌려줘 한 칸 밀립니다.",
    ],
  },
  {
    slug: "distinct-run",
    title: "색이 겹치지 않는 가장 긴 띠",
    tags: ["슬라이딩 윈도우", "해시"],
    summary: "같은 글자가 두 번 나오지 않는 가장 긴 이어진 구간의 길이를 구합니다.",
    story:
      "색실을 한 글자씩 적은 줄이 있습니다. 이 가운데 **같은 색이 한 번도 겹치지 않는** 이어진 구간을 잘라 무지개 띠를 만들려고 합니다.\n\n만들 수 있는 가장 긴 띠의 길이를 돌려주세요.",
    inputs: ["`colors`: 영문 소문자로 된 문자열 (길이 0 이상 100,000 이하)"],
    output: "같은 글자가 없는 가장 긴 구간의 길이",
    params: "colors",
    fallback: "-1",
    examples: [c(["silksilk"], 4), c(["aaaa"], 1)],
    hidden: [
      c([""], 0),
      c(["abcdef"], 6),
      c(["abba"], 2),
      c(["dyeyed"], 3),
      c(["threads"], 7),
      c(["loomloom"], 3),
      c(["ab".repeat(10_000)], 2),
    ],
    reread:
      "구간 안의 글자가 **모두 달라야** 합니다. 이어진 구간이어야 하므로 중간 글자를 건너뛸 수 없습니다.",
    trace:
      "`abba`. 창이 `ab`까지 늘어난 뒤 두 번째 b를 만납니다. 앞의 b가 1번 자리에 있으므로 창의 왼쪽 끝을 2로 옮깁니다(`b`). 다음 a는 0번 자리에 있었지만 이미 창 밖이므로 그대로 넣어 `ba`가 됩니다. 가장 긴 길이는 2입니다.",
    plan: "글자마다 **마지막으로 나온 자리**를 Map에 적어 둡니다. 새 글자가 지금 창 안에 이미 있으면, 창의 왼쪽 끝을 그 자리 바로 다음으로 옮깁니다. 왼쪽 끝은 뒤로 돌아가지 않아야 하므로 `Math.max`를 씁니다.",
    edges: [
      "전에 나온 자리가 창 밖(왼쪽 끝보다 앞)이면 창을 줄이지 않습니다(`abba`).",
      "빈 문자열이면 0입니다.",
    ],
    answer: `function solution(colors) {
  // 글자 → 마지막으로 나온 자리
  const lastSeen = new Map();
  let longest = 0;
  // 창의 왼쪽 끝
  let left = 0;
  for (let right = 0; right < colors.length; right++) {
    const color = colors[right];
    // 이 글자가 전에 나온 적이 있다면, 왼쪽 끝을 그 다음 자리로 옮긴다.
    // Math.max를 쓰는 까닭: 그 자리가 이미 창 밖이면 왼쪽 끝이 뒤로 돌아가면 안 된다.
    if (lastSeen.has(color)) left = Math.max(left, lastSeen.get(color) + 1);
    lastSeen.set(color, right);
    // 지금 창의 길이는 right - left + 1이다.
    longest = Math.max(longest, right - left + 1);
  }
  return longest;
}`,
    reference: `function solution(colors) {
  let longest = 0;
  for (let start = 0; start < colors.length; start++) {
    const seen = new Set();
    let end = start;
    while (end < colors.length && !seen.has(colors[end])) seen.add(colors[end++]);
    longest = Math.max(longest, end - start);
  }
  return longest;
}`,
    approach:
      "'조건을 만족하는 가장 긴 구간'은 늘었다 줄었다 하는 창으로 풉니다. 조건이 깨지는 순간 왼쪽 끝을 어디로 옮길지가 요점입니다.",
    keyIdea: "글자의 마지막 자리를 기억해 두면 왼쪽 끝을 한 번에 건너뛸 수 있습니다.",
    time: "O(n)",
    space: "O(k)",
    note: "글자 n개를 한 번씩 보고, 서로 다른 글자 k가지를 Map에 담습니다.",
    pitfalls: [
      "`left = lastSeen.get(color) + 1`로만 써서 `abba`에서 왼쪽 끝이 뒤로 갑니다.",
      "전체에서 서로 다른 글자 수를 돌려줍니다.",
    ],
  },
  {
    slug: "color-combos",
    title: "길이 합이 맞는 조합 세기",
    tags: ["동적 계획법", "부분집합"],
    summary: "실 몇 가닥을 골라 길이 합이 목표와 같아지는 방법의 수를 셉니다.",
    story:
      "실 몇 가닥을 골라 이어서 길이가 정확히 `target`인 끈을 만들려고 합니다. 실마다 고르거나 고르지 않거나 둘 중 하나입니다. 길이가 같아도 다른 실이면 다른 방법으로 셉니다.\n\n고르는 방법이 몇 가지인지 돌려주세요.",
    inputs: [
      "`threads`: 실 길이 배열 (1개 이상 20개 이하, 각 값은 1 이상 1,000 이하)",
      "`target`: 목표 길이 (1 이상 20,000 이하)",
    ],
    output: "합이 `target`인 조합의 수",
    params: "threads, target",
    fallback: "-1",
    examples: [c([[1, 2, 3], 3], 2), c([[2, 2], 2], 2)],
    hidden: [
      c([[1, 1, 1, 1], 2], 6),
      c([[3, 5, 7], 4], 0),
      c([[1, 2, 3, 4, 5], 5], 3),
      c([[10], 10], 1),
      c([[1, 2, 4, 8, 16], 31], 1),
      c([new Array(20).fill(1), 10], 184756),
    ],
    reread:
      "`[1, 2, 3]`으로 3을 만드는 방법은 `{3}`과 `{1, 2}` 두 가지입니다. 순서는 상관없고 **어떤 실을 골랐는지**만 봅니다.",
    trace:
      "`[2, 2]`, target 2. 처음에는 '합 0을 만드는 방법 1가지'뿐입니다. 첫 번째 2를 보면 합 2를 만드는 방법이 1가지 생깁니다. 두 번째 2를 보면 합 0에서 또 합 2로 갈 수 있어 2가지가 됩니다.",
    plan: "`ways[s]`를 '지금까지 본 실로 합 s를 만드는 방법의 수'로 둡니다. 실 하나를 볼 때 `ways[s] += ways[s − 길이]`로 고칩니다. 이때 **s를 큰 쪽에서 작은 쪽으로** 돌아야 같은 실을 두 번 쓰지 않습니다.",
    edges: [
      "s를 작은 쪽부터 돌면 방금 고친 값을 다시 써서 같은 실을 여러 번 고른 것이 됩니다.",
      "`ways[0] = 1`(아무것도 고르지 않음)에서 시작합니다.",
    ],
    answer: `function solution(threads, target) {
  // ways[s]: 지금까지 본 실 가운데 몇 개를 골라 합 s를 만드는 방법의 수
  const ways = new Array(target + 1).fill(0);
  // 아무것도 고르지 않으면 합이 0이다. 한 가지 방법.
  ways[0] = 1;
  for (const thread of threads) {
    // 큰 합에서 작은 합 쪽으로 돈다.
    // 그래야 ways[s - thread]가 "이 실을 보기 전"의 값이라 같은 실을 두 번 쓰지 않는다.
    for (let s = target; s >= thread; s--) {
      ways[s] += ways[s - thread];
    }
  }
  return ways[target];
}`,
    reference: `function solution(threads, target) {
  const count = (index, left) => {
    if (left === 0) return 1;
    if (left < 0 || index === threads.length) return 0;
    return count(index + 1, left - threads[index]) + count(index + 1, left);
  };
  return count(0, target);
}`,
    approach:
      "실마다 '고른다/안 고른다' 두 갈래가 있어 모든 경우는 2ⁿ가지입니다. 합이 같은 경우를 한 칸에 모아 세면 훨씬 빨라집니다(배낭 문제의 개수 세기).",
    keyIdea: "합을 **거꾸로** 돌며 `ways[s] += ways[s − 길이]`를 하면 실마다 한 번만 쓰입니다.",
    time: "O(n × target)",
    space: "O(target)",
    note: "실 n개마다 합 target개를 한 번씩 고칩니다.",
    pitfalls: [
      "합을 작은 쪽부터 돌아 같은 실을 여러 번 고른 경우까지 셉니다.",
      "`ways[0]`을 0으로 두어 모든 답이 0이 됩니다.",
    ],
  },
  {
    slug: "kth-order",
    title: "k번째 바느질 순서",
    tags: ["수학", "순열"],
    summary: "글자를 늘어놓는 모든 순서 가운데 사전순으로 k번째인 것을 찾습니다.",
    story:
      "색실마다 한 글자 이름이 있고, 모든 색을 한 번씩 쓰는 바느질 순서를 **사전순**으로 적은 목록이 있습니다.\n\n그 목록에서 `k`번째(1부터) 순서를 문자열로 돌려주세요.",
    inputs: [
      "`colors`: 서로 다른 영문 소문자로 된 문자열 (길이 1 이상 10 이하, 정렬되어 있지 않을 수 있음)",
      "`k`: 순번 (1 이상, 가능한 순서의 수 이하)",
    ],
    output: "사전순으로 `k`번째인 순서",
    params: "colors, k",
    fallback: '""',
    examples: [c(["abc", 1], "abc"), c(["abc", 4], "bca")],
    hidden: [
      c(["a", 1], "a"),
      c(["ba", 2], "ba"),
      c(["abc", 6], "cba"),
      c(["abcd", 9], "bcad"),
      c(["dcba", 1], "abcd"),
      c(["abcdefgh", 40_320], "hgfedcba"),
    ],
    reread:
      "`abc`의 순서는 abc, acb, bac, bca, cab, cba 여섯 가지입니다. 4번째는 `bca`입니다. 입력 글자가 정렬되어 있지 않을 수 있습니다.",
    trace:
      "`abcd`의 9번째. 첫 글자가 정해지면 나머지 3글자의 순서는 3! = 6가지입니다. 1~6번은 a로, 7~12번은 b로 시작하므로 첫 글자는 b이고, 그 안에서 3번째입니다. 남은 `acd`에서 둘째 글자마다 2가지씩이므로 1~2번은 a, 3~4번은 c로 시작합니다. 둘째 글자는 c, 그 안에서 1번째인 `ad`를 붙여 `bcad`입니다.",
    plan: "모든 순서를 만들어 보면 글자가 10개일 때 360만 가지입니다. 대신 '앞 글자가 정해지면 뒤는 (남은 글자 수 − 1)! 가지'라는 점을 써서, 묶음 크기로 나눈 **몫**으로 글자를 고르고 **나머지**로 묶음 안의 순번을 이어 갑니다. `k`를 0부터 세도록 1을 빼 두면 계산이 깔끔합니다.",
    edges: [
      "먼저 글자를 정렬합니다.",
      "`k`를 1 줄여 0부터 세면 몫·나머지가 그대로 자리 번호가 됩니다.",
    ],
    answer: `function solution(colors, k) {
  // 아직 쓰지 않은 글자를 사전순으로 놓는다.
  const left = [...colors].sort();
  // factorial[i] = i! (i개를 늘어놓는 방법의 수)
  const factorial = [1];
  for (let i = 1; i <= left.length; i++) factorial.push(factorial[i - 1] * i);
  // 0부터 세는 순번으로 바꾼다.
  let index = k - 1;
  let order = "";
  while (left.length > 0) {
    // 첫 글자를 하나 정하면 나머지를 늘어놓는 방법은 이만큼이다.
    const block = factorial[left.length - 1];
    // 몫이 "몇 번째 글자로 시작하는 묶음인가"를 알려 준다.
    const pick = Math.floor(index / block);
    // splice(자리, 1)은 그 글자를 빼내 배열로 돌려준다. 쓴 글자는 목록에서 사라진다.
    order += left.splice(pick, 1)[0];
    // 나머지가 그 묶음 안에서의 순번이다.
    index %= block;
  }
  return order;
}`,
    reference: `function solution(colors, k) {
  const letters = [...colors].sort();
  const used = new Array(letters.length).fill(false);
  let seen = 0;
  let found = "";
  const build = (prefix) => {
    if (found) return;
    if (prefix.length === letters.length) {
      seen++;
      if (seen === k) found = prefix;
      return;
    }
    for (let i = 0; i < letters.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      build(prefix + letters[i]);
      used[i] = false;
    }
  };
  build("");
  return found;
}`,
    approach:
      "순서를 하나하나 만들지 않고, 묶음의 크기(계승)를 이용해 `k`번째가 어느 묶음에 있는지 바로 찾아 들어갑니다.",
    keyIdea:
      "남은 글자가 m개면 첫 글자 하나마다 (m − 1)!가지가 딸려 있습니다. 몫으로 글자를, 나머지로 다음 순번을 정합니다.",
    time: "O(n^2)",
    space: "O(n)",
    note: "글자 n개를 차례로 고르고, 고를 때마다 `splice`가 배열을 당깁니다.",
    pitfalls: [
      "`k`를 1 줄이지 않아 묶음의 경계(예: 6번째)에서 한 칸 밀립니다.",
      "모든 순서를 만들어 메모리와 시간을 다 씁니다.",
    ],
  },
  {
    slug: "cloth-paths",
    title: "구멍 난 천 위의 길",
    tags: ["동적 계획법", "격자"],
    summary: "구멍을 피해 오른쪽·아래로만 가는 길이 몇 가지인지 셉니다.",
    story:
      "격자 천의 왼쪽 위 칸에서 오른쪽 아래 칸까지 실을 꿰려고 합니다. 바늘은 **오른쪽이나 아래로만** 한 칸씩 움직이고, 구멍 난 칸(`#`)은 지날 수 없습니다.\n\n길이 몇 가지인지 1,000,000,007로 나눈 나머지를 돌려주세요.",
    inputs: [
      "`cloth`: 문자열 배열 (행·열 1 이상 1,000 이하, 각 글자는 `.` 또는 `#`, 시작 칸과 도착 칸은 `.`)",
    ],
    output: "길의 수를 1,000,000,007로 나눈 나머지",
    params: "cloth",
    fallback: "-1",
    examples: [c([["..", ".."]], 2), c([[".#", ".."]], 1)],
    hidden: [
      c([["."]], 1),
      c([["...", "...", "..."]], 6),
      c([["...", ".#.", "..."]], 2),
      c([["..#", "...", "#.."]], 4),
      c([[".#", "#."]], 0),
      c([[".".repeat(1000)]], 1),
      c([openCloth], 333606206),
    ],
    reread: "어떤 칸에 오는 방법은 **위에서 내려오거나 왼쪽에서 오는** 두 가지뿐입니다.",
    trace:
      "`..#` / `...` / `#..`의 칸마다 '그 칸까지 오는 길의 수'를 적으면 첫 줄 1, 1, 0 / 둘째 줄 1, 2, 2 / 셋째 줄 0, 2, 4입니다. 오른쪽 아래의 4가 답입니다.",
    plan: "`ways[r][c] = ways[r − 1][c] + ways[r][c − 1]`이고, 구멍 난 칸은 0입니다. 위 줄의 값만 있으면 되므로, 한 줄짜리 배열을 왼쪽부터 덮어써 가며 계산할 수 있습니다. 덮어쓰기 전의 `row[c]`가 '위 칸', 방금 고친 `row[c − 1]`이 '왼쪽 칸'입니다.",
    edges: ["구멍 난 칸은 0으로 되돌려야 다음 줄에 값이 새지 않습니다.", "길이 없으면 0입니다."],
    answer: `function solution(cloth) {
  const MOD = 1_000_000_007;
  const cols = cloth[0].length;
  // row[c]: 지금 보고 있는 줄의 c번 칸까지 오는 길의 수
  const row = new Array(cols).fill(0);
  // 시작 칸에 "서 있는" 한 가지
  row[0] = 1;
  for (const line of cloth) {
    for (let c = 0; c < cols; c++) {
      if (line[c] === "#") {
        // 구멍 난 칸으로는 올 수 없다.
        row[c] = 0;
      } else if (c > 0) {
        // 덮어쓰기 전의 row[c]는 위 칸의 값, row[c - 1]은 방금 구한 왼쪽 칸의 값이다.
        row[c] = (row[c] + row[c - 1]) % MOD;
      }
      // c가 0이고 구멍이 아니면 위 칸의 값을 그대로 물려받는다.
    }
  }
  return row[cols - 1];
}`,
    reference: `function solution(cloth) {
  const MOD = 1000000007;
  const rows = cloth.length;
  const cols = cloth[0].length;
  const ways = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = rows - 1; r >= 0; r--) {
    for (let c = cols - 1; c >= 0; c--) {
      if (cloth[r][c] === "#") continue;
      if (r === rows - 1 && c === cols - 1) ways[r][c] = 1;
      else ways[r][c] = ((ways[r + 1]?.[c] ?? 0) + (ways[r][c + 1] ?? 0)) % MOD;
    }
  }
  return ways[0][0];
}`,
    approach:
      "격자에서 길의 수를 세는 동적 계획법입니다. 칸마다 '여기까지 오는 길의 수'를 적어 나가면 마지막 칸의 값이 답입니다.",
    keyIdea: "오는 방향이 둘뿐이므로 `위 칸 + 왼쪽 칸`입니다. 구멍은 0입니다.",
    time: "O(R × C)",
    space: "O(C)",
    note: "모든 칸을 한 번씩 계산하고, 한 줄짜리 배열만 씁니다.",
    pitfalls: [
      "구멍 난 칸의 값을 0으로 되돌리지 않아 위 줄의 값이 남습니다.",
      "나머지를 구하지 않아 큰 격자에서 숫자가 정확하지 않게 됩니다.",
    ],
  },
  {
    slug: "shelf-slot",
    title: "정렬된 선반에서 자리 찾기",
    tags: ["이분 탐색"],
    summary: "정렬된 배열에서 새 값이 들어갈 가장 앞자리를 찾습니다.",
    story:
      "선반에 실패가 길이순(오름차순)으로 놓여 있습니다. 새 실패를 순서가 흐트러지지 않게 꽂으려고 합니다. 같은 길이의 실패가 있으면 **그 앞**에 꽂습니다.\n\n새 실패가 들어갈 자리 번호를 돌려주세요. 곧 길이가 `value` 이상인 첫 실패의 자리이고, 그런 실패가 없으면 배열의 길이입니다.",
    inputs: [
      "`shelf`: 오름차순으로 정렬된 정수 배열 (0개 이상 100,000개 이하)",
      "`value`: 새 실패의 길이",
    ],
    output: "`value` 이상인 첫 값의 자리 번호. 없으면 배열 길이",
    params: "shelf, value",
    fallback: "-1",
    examples: [c([[1, 3, 5, 7], 5], 2), c([[1, 3, 5, 7], 4], 2)],
    hidden: [
      c([[], 1], 0),
      c([[2, 2, 2], 2], 0),
      c([[1, 2, 3], 10], 3),
      c([[5], 1], 0),
      c([[1, 1, 2, 2, 3, 3], 3], 4),
      c([evens, 20_001], 10_001),
    ],
    reread:
      "찾는 것은 '`value`와 같은 값'이 아니라 **`value` 이상인 첫 자리**입니다. 없는 값이어도 들어갈 자리는 있습니다.",
    trace:
      "`[1, 3, 5, 7]`에서 4가 들어갈 자리. 범위 [0, 4)의 가운데 2번(5)은 4 이상이므로 답은 2번이거나 그 앞입니다. 범위 [0, 2)의 가운데 1번(3)은 4보다 작으므로 답은 그 뒤입니다. 범위가 [2, 2)로 비었으므로 답은 2입니다.",
    plan: "정렬되어 있으므로 가운데 값을 보고 범위를 절반씩 버립니다. 범위를 `[low, high)`(high는 포함하지 않음)로 잡으면, '답이 될 수 있는 자리'가 0부터 배열 길이까지라는 것을 자연스럽게 나타낼 수 있습니다.",
    edges: [
      "모든 값이 `value`보다 작으면 배열 길이를 돌려줍니다.",
      "같은 값이 여러 개면 가장 앞자리입니다.",
    ],
    answer: `function solution(shelf, value) {
  // 답은 0 이상 shelf.length 이하다. [low, high) 범위에서 찾는다.
  let low = 0;
  let high = shelf.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (shelf[mid] >= value) {
      // mid가 답일 수도 있다. mid를 버리지 않고 왼쪽 절반으로 좁힌다.
      high = mid;
    } else {
      // mid와 그 왼쪽은 모두 value보다 작다. 오른쪽 절반으로 좁힌다.
      low = mid + 1;
    }
  }
  // low와 high가 만난 곳이 답이다.
  return low;
}`,
    reference: `function solution(shelf, value) {
  const at = shelf.findIndex((length) => length >= value);
  return at === -1 ? shelf.length : at;
}`,
    approach:
      "정렬된 배열에서 '조건을 만족하는 첫 자리'를 찾는 이분 탐색입니다. 값을 찾는 탐색보다 이 모양(lower bound)이 훨씬 자주 쓰입니다.",
    keyIdea: "조건이 참이면 `high = mid`, 거짓이면 `low = mid + 1`. 범위는 `[low, high)`입니다.",
    time: "O(log n)",
    space: "O(1)",
    note: "범위를 절반씩 줄이므로 10만 개에서도 17번 안에 끝납니다.",
    pitfalls: [
      "`high = mid - 1`로 써서 답이 될 수 있는 자리를 버립니다.",
      "`high`를 `length - 1`로 잡아 '맨 뒤에 꽂는' 경우를 놓칩니다.",
    ],
  },
  {
    slug: "ribbon-share",
    title: "리본 나눠 주기",
    tags: ["탐욕법", "정렬"],
    summary: "바라는 길이 이상의 리본을 받는 사람이 가장 많도록 나눠 줍니다.",
    story:
      "체험 교실 참가자마다 **바라는 최소 리본 길이**가 있습니다. 리본은 한 사람에게 하나만 줄 수 있고, 바라는 길이 이상을 받아야 만족합니다. 리본을 자르거나 이을 수는 없습니다.\n\n만족하는 참가자가 **가장 많을 때** 그 수를 돌려주세요.",
    inputs: [
      "`wishes`: 참가자가 바라는 길이 배열 (0개 이상 100,000개 이하)",
      "`ribbons`: 리본 길이 배열 (0개 이상 100,000개 이하)",
    ],
    output: "만족시킬 수 있는 참가자 수의 최댓값",
    params: "wishes, ribbons",
    fallback: "-1",
    examples: [
      c(
        [
          [1, 2, 3],
          [1, 1],
        ],
        1,
      ),
      c(
        [
          [2, 4],
          [3, 5, 1],
        ],
        2,
      ),
    ],
    hidden: [
      c([[], [1]], 0),
      c([[5], []], 0),
      c(
        [
          [3, 3, 3],
          [3, 3],
        ],
        2,
      ),
      c(
        [
          [10, 1],
          [2, 9],
        ],
        1,
      ),
      c(
        [
          [1, 2, 3, 4],
          [4, 3, 2, 1],
        ],
        4,
      ),
      c(
        [
          [7, 8, 9],
          [1, 2, 3],
        ],
        0,
      ),
    ],
    reread:
      "긴 리본을 조금만 바라는 사람에게 주면 아깝습니다. **바라는 길이가 작은 사람에게 가장 짧은, 그러나 충분한 리본**을 주는 것이 좋아 보입니다.",
    trace:
      "wishes `[2, 4]`, ribbons `[3, 5, 1]`. 정렬하면 `[2, 4]`와 `[1, 3, 5]`. 길이 1은 2를 바라는 사람에게 모자라므로 버립니다. 3은 2를 바라는 사람에게 줍니다. 5는 4를 바라는 사람에게 줍니다. 2명입니다.",
    plan: "둘 다 오름차순으로 정렬합니다. 리본을 짧은 것부터 보면서, 지금 가장 적게 바라는 사람을 만족시킬 수 있으면 주고 다음 사람으로 넘어갑니다. 모자라면 그 리본은 누구에게도 쓸 수 없으므로 버립니다.",
    edges: ["참가자나 리본이 없으면 0입니다.", "리본이 남거나 참가자가 남을 수 있습니다."],
    answer: `function solution(wishes, ribbons) {
  // 바라는 길이와 리본을 모두 짧은 순서로 정렬한다.
  const want = [...wishes].sort((a, b) => a - b);
  const have = [...ribbons].sort((a, b) => a - b);
  // 다음으로 만족시킬 참가자의 자리. 곧 지금까지 만족시킨 수이기도 하다.
  let happy = 0;
  for (const ribbon of have) {
    // 모두 만족시켰다면 더 볼 필요가 없다.
    if (happy === want.length) break;
    // 이 리본이 지금 참가자에게 충분하면 준다.
    // 모자라면 이 리본은 더 많이 바라는 뒤 사람들에게도 모자라므로 그냥 넘어간다.
    if (ribbon >= want[happy]) happy++;
  }
  return happy;
}`,
    reference: `function solution(wishes, ribbons) {
  const want = [...wishes].sort((a, b) => b - a);
  const have = [...ribbons].sort((a, b) => b - a);
  let given = 0;
  for (const wish of want) {
    if (given < have.length && have[given] >= wish) given++;
  }
  return given;
}`,
    approach:
      "그때그때 가장 좋아 보이는 선택을 하는 탐욕법입니다. '가장 적게 바라는 사람에게 충분한 것 중 가장 짧은 리본'이 왜 손해가 없는지 설명할 수 있어야 합니다.",
    keyIdea:
      "짧은 리본으로 만족시킬 수 있는 사람을 먼저 만족시키면, 긴 리본이 더 까다로운 사람을 위해 남습니다.",
    time: "O(n log n + m log m)",
    space: "O(n + m)",
    note: "정렬이 대부분이고, 그 뒤로는 두 배열을 한 번씩 훑습니다.",
    pitfalls: [
      "정렬하지 않고 앞에서부터 짝짓습니다.",
      "모자란 리본을 만났을 때 참가자를 건너뜁니다(건너뛸 것은 리본입니다).",
    ],
  },
  {
    slug: "branch-depth",
    title: "가지 친 실의 깊이",
    tags: ["트리", "BFS"],
    summary: "부모 배열로 주어진 트리의 깊이를 구합니다.",
    story:
      "굵은 실 한 가닥에서 가는 실이 갈라지고, 거기서 다시 갈라집니다. 마디마다 번호가 있고 `parent[i]`는 `i`번 마디가 갈라져 나온 마디의 번호입니다. 맨 처음 마디(뿌리)의 부모는 `-1`입니다.\n\n뿌리에서 가장 먼 끝 마디까지 **거쳐 가는 마디의 수**(뿌리와 끝 포함)를 돌려주세요.",
    inputs: [
      "`parent`: 부모 번호 배열 (길이 1 이상 100,000 이하, 값이 -1인 칸이 정확히 하나이고 전체가 하나의 트리)",
    ],
    output: "뿌리에서 가장 깊은 마디까지의 마디 수",
    params: "parent",
    fallback: "0",
    examples: [c([[-1, 0, 0, 1]], 3), c([[-1]], 1)],
    hidden: [
      c([[-1, 0, 1, 2, 3]], 5),
      c([[-1, 0, 0, 0]], 2),
      c([[-1, 0, 0, 1, 1, 2, 5]], 4),
      c([[1, -1, 1]], 2),
      c([[2, 0, -1]], 3),
      c([chain], 20_000),
    ],
    reread:
      "부모 번호만 주어지므로, 먼저 '마디마다 자식이 누구인지'로 바꿔야 뿌리에서 아래로 내려갈 수 있습니다. 뿌리가 0번이 아닐 수도 있습니다.",
    trace:
      "`[-1, 0, 0, 1]`. 0번이 뿌리이고 자식은 1번과 2번, 1번의 자식은 3번입니다. 0 → 1 → 3으로 마디 3개를 거치는 길이 가장 깁니다.",
    plan: "자식 목록을 만든 뒤 뿌리에서 BFS로 한 층씩 내려갑니다. 층의 수가 곧 깊이입니다. 마디가 10만 개까지 한 줄로 이어질 수 있으므로 재귀는 호출 깊이 한도를 넘을 수 있습니다. 반복문으로 풉니다.",
    edges: [
      "뿌리는 `parent` 값이 -1인 마디입니다(0번이 아닐 수 있음).",
      "마디가 하나면 깊이는 1입니다.",
    ],
    answer: `function solution(parent) {
  const n = parent.length;
  // children[v]: v번 마디에서 갈라져 나온 마디들
  const children = Array.from({ length: n }, () => []);
  let root = 0;
  for (let v = 0; v < n; v++) {
    if (parent[v] === -1) root = v; // 부모가 없는 마디가 뿌리다.
    else children[parent[v]].push(v);
  }
  let depth = 0;
  // 지금 층에 있는 마디들. 뿌리 하나에서 시작한다.
  let layer = [root];
  while (layer.length > 0) {
    // 이 층이 있으니 깊이가 1 늘어난다.
    depth++;
    // 다음 층은 지금 층 마디들의 자식을 모두 모은 것이다.
    const next = [];
    for (const v of layer) {
      for (const child of children[v]) next.push(child);
    }
    layer = next;
  }
  return depth;
}`,
    reference: `function solution(parent) {
  const depth = new Array(parent.length).fill(0);
  let deepest = 0;
  for (let v = 0; v < parent.length; v++) {
    const path = [];
    let at = v;
    while (at !== -1 && depth[at] === 0) {
      path.push(at);
      at = parent[at];
    }
    let base = at === -1 ? 0 : depth[at];
    while (path.length) depth[path.pop()] = ++base;
    deepest = Math.max(deepest, depth[v]);
  }
  return deepest;
}`,
    approach:
      "트리는 '순환이 없는 그래프'입니다. 주어진 모양(부모 배열)을 탐색하기 좋은 모양(자식 목록)으로 바꾼 뒤 층별로 내려갑니다.",
    keyIdea: "BFS를 층 단위로 돌리면 층의 수가 깊이입니다.",
    time: "O(n)",
    space: "O(n)",
    note: "마디마다 자식 목록에 한 번 들어가고 한 번 꺼내집니다.",
    pitfalls: [
      "재귀로 풀어 한 줄로 긴 트리에서 호출 깊이 한도를 넘습니다.",
      "뿌리를 0번으로 가정합니다.",
    ],
  },
  {
    slug: "dye-turns",
    title: "염색 통 돌려 쓰기",
    tags: ["큐", "시뮬레이션"],
    summary: "정해진 시간씩 돌아가며 작업할 때 일이 끝나는 순서를 구합니다.",
    story:
      "염색 통이 하나뿐이라 주문을 **돌아가며** 조금씩 처리합니다. 줄 맨 앞의 주문을 `slice`분 동안 처리하고, 아직 끝나지 않았으면 **줄 맨 뒤**로 보냅니다. 남은 시간이 `slice`분 이하이면 그 자리에서 끝납니다.\n\n주문이 **끝나는 순서대로** 주문 번호(0부터)를 담은 배열을 돌려주세요.",
    inputs: [
      "`jobs`: 주문마다 필요한 시간 배열 (1개 이상 100개 이하, 각 값은 1 이상 1,000 이하)",
      "`slice`: 한 번에 처리하는 시간 (1 이상 1,000 이하)",
    ],
    output: "끝나는 순서대로의 주문 번호 배열",
    params: "jobs, slice",
    fallback: "[]",
    examples: [c([[3, 1, 2], 2], [1, 2, 0]), c([[5], 2], [0])],
    hidden: [
      c([[1, 1, 1], 1], [0, 1, 2]),
      c([[4, 2], 2], [1, 0]),
      c([[2, 4, 6], 10], [0, 1, 2]),
      c([[3, 3], 1], [0, 1]),
      c([[5, 1, 3, 2], 2], [1, 3, 2, 0]),
    ],
    reread:
      "'앞에서 꺼내고 뒤에 넣는다'는 **큐**입니다. 주문 번호와 남은 시간을 함께 들고 다녀야 합니다.",
    trace:
      "`[3, 1, 2]`, slice 2. 0번을 2분 처리해 1분이 남아 뒤로 보냅니다. 1번은 1분이면 끝납니다(끝: 1). 2번은 2분이면 끝납니다(끝: 2). 다시 0번 차례에 남은 1분을 처리합니다(끝: 0). 답은 `[1, 2, 0]`입니다.",
    plan: "큐에 `[번호, 남은 시간]`을 넣고, 앞에서 하나 꺼내 `slice`만큼 줄입니다. 0 이하가 되면 끝난 목록에 넣고, 아니면 다시 뒤에 넣습니다. 큐가 빌 때까지 되풀이합니다.",
    edges: [
      "남은 시간이 `slice`와 같으면 그 차례에 끝납니다.",
      "뒤로 보낸 주문은 원래의 순서를 지킵니다.",
    ],
    answer: `function solution(jobs, slice) {
  // 큐에 [주문 번호, 남은 시간]을 순서대로 넣는다.
  const queue = jobs.map((time, index) => [index, time]);
  const done = [];
  // head는 다음에 꺼낼 자리다. 배열 앞을 실제로 지우지 않고 자리만 옮긴다.
  for (let head = 0; head < queue.length; head++) {
    const [index, left] = queue[head];
    if (left <= slice) {
      // 이번 차례에 끝난다.
      done.push(index);
    } else {
      // 아직 남았다. 줄어든 시간과 함께 줄 맨 뒤로 보낸다.
      queue.push([index, left - slice]);
    }
  }
  return done;
}`,
    reference: `function solution(jobs, slice) {
  const left = [...jobs];
  const done = [];
  let waiting = jobs.map((_, index) => index);
  while (waiting.length) {
    const still = [];
    for (const index of waiting) {
      left[index] -= slice;
      if (left[index] <= 0) done.push(index);
      else still.push(index);
    }
    waiting = still;
  }
  return done;
}`,
    approach:
      "'차례대로, 끝나지 않으면 다시 줄 뒤로'는 큐로 그대로 옮길 수 있습니다. 운영체제의 라운드 로빈 스케줄링과 같은 구조입니다.",
    keyIdea:
      "큐에 번호와 남은 시간을 묶어 넣습니다. 꺼낼 자리(head)만 옮기면 `shift()` 없이 큐를 쓸 수 있습니다.",
    time: "O(T / slice)",
    space: "O(T / slice)",
    note: "T는 필요한 시간의 합입니다. 주문마다 `필요 시간 ÷ slice`번 줄을 섭니다.",
    pitfalls: [
      "남은 시간이 `slice`와 같을 때 한 번 더 줄 뒤로 보냅니다.",
      "남은 시간만 큐에 넣어 어느 주문인지 알 수 없게 됩니다.",
    ],
  },
  {
    slug: "best-streak",
    title: "가장 이익이 큰 연속 작업일",
    tags: ["동적 계획법", "배열"],
    summary: "이어진 날들의 손익 합이 가장 큰 구간을 찾습니다.",
    story:
      "공방의 날마다 손익이 적혀 있습니다. 이익은 양수, 손해는 음수입니다. **이어진 며칠**을 골라 손익을 더했을 때 가장 큰 값을 알고 싶습니다. 적어도 하루는 골라야 합니다.\n\n가장 큰 합을 돌려주세요.",
    inputs: [
      "`profits`: 날마다의 손익 배열 (1개 이상 100,000개 이하, 각 값은 -10,000 이상 10,000 이하)",
    ],
    output: "이어진 구간의 합 가운데 가장 큰 값",
    params: "profits",
    fallback: "0.5",
    examples: [c([[2, -1, 3]], 4), c([[-3, -1, -2]], -1)],
    hidden: [
      c([[5]], 5),
      c([[-5]], -5),
      c([[1, 2, 3]], 6),
      c([[4, -10, 5, -1, 5]], 9),
      c([[-2, 3, -1, 2, -5, 4]], 4),
      c([[0, 0]], 0),
      c([zigzag], 1),
    ],
    reread: "모두 손해인 날뿐이어도 하루는 골라야 합니다. 그때는 가장 덜 손해 본 하루가 답입니다.",
    trace:
      "`[4, -10, 5, -1, 5]`. '오늘로 끝나는 가장 좋은 구간의 합'을 차례로 적으면 4, −6, 5(앞을 버리고 새로 시작), 4, 9입니다. 가장 큰 값은 9입니다.",
    plan: "날마다 두 가지 가운데 고릅니다. 어제까지의 구간에 **오늘을 이어 붙이거나**, 오늘부터 **새로 시작**하거나. 어제까지의 합이 음수이면 이어 붙이는 것이 손해이므로 새로 시작합니다. 이렇게 구한 값들의 최댓값이 답입니다.",
    edges: [
      "최댓값의 처음 값을 0으로 두면 모두 음수일 때 틀립니다. 첫날의 값에서 시작합니다.",
      "0도 값입니다.",
    ],
    answer: `function solution(profits) {
  // current: 오늘로 끝나는 구간 가운데 가장 큰 합
  let current = profits[0];
  // best: 지금까지 본 모든 구간 가운데 가장 큰 합
  let best = profits[0];
  for (let i = 1; i < profits.length; i++) {
    // 어제까지의 합에 오늘을 잇는 것과, 오늘부터 새로 시작하는 것 중 큰 쪽을 고른다.
    current = Math.max(current + profits[i], profits[i]);
    if (current > best) best = current;
  }
  return best;
}`,
    reference: `function solution(profits) {
  let best = -Infinity;
  let prefix = 0;
  let lowest = 0;
  for (const profit of profits) {
    prefix += profit;
    best = Math.max(best, prefix - lowest);
    lowest = Math.min(lowest, prefix);
  }
  return best;
}`,
    approach:
      "모든 구간을 다 보면 O(n²)입니다. '오늘로 끝나는 가장 좋은 구간'만 들고 다니면 한 번 훑는 것으로 끝납니다(카데인 알고리즘).",
    keyIdea: "`current = max(current + 오늘, 오늘)`. 앞의 합이 짐이 되면 버리고 새로 시작합니다.",
    time: "O(n)",
    space: "O(1)",
    note: "날 n개를 한 번씩 보고 변수 두 개만 씁니다.",
    pitfalls: [
      "`best`를 0에서 시작해 모두 음수일 때 0을 돌려줍니다.",
      "음수를 만나면 무조건 구간을 끊습니다(작은 손해는 안고 가는 것이 나을 수 있음).",
    ],
  },
]);
