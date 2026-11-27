import { codeBlock, doc, h, p, t, ul } from "@unravel/domain";
import { c, editorial, type SeedProblem, starter, step } from "./shared";

// Lv.5 최상급
// Unravel이 직접 만든 원본 문제다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았다.
// 기대값은 손으로 적었고, level-5.test.ts가 참고 풀이·모범 답안·해설 코드로 모두 다시 확인한다.

const editAnswer =
  "function solution(a, b) {\n  // prev[j] = a의 앞 i글자를 b의 앞 j글자로 바꾸는 최소 횟수(두 줄만 번갈아 써서 메모리를 줄인다).\n  let prev = Int32Array.from({ length: b.length + 1 }, (_, j) => j);\n  let cur = new Int32Array(b.length + 1);\n  for (let i = 1; i <= a.length; i++) {\n    cur[0] = i;\n    for (let j = 1; j <= b.length; j++) {\n      if (a[i - 1] === b[j - 1]) cur[j] = prev[j - 1]; // 같은 글자는 그대로 둔다.\n      else cur[j] = 1 + Math.min(prev[j], cur[j - 1], prev[j - 1]); // 빼기·넣기·바꾸기\n    }\n    [prev, cur] = [cur, prev]; // 두 줄을 번갈아 쓴다.\n  }\n  return prev[b.length];\n}";
const tourAnswer =
  "function solution(dist) {\n  const n = dist.length;\n  if (n === 1) return 0;\n  const FULL = 1 << n;\n  // best[mask * n + v] = 0에서 출발해 mask의 공방을 모두 들르고 v에 서 있을 때의 최소 거리\n  const best = new Float64Array(FULL * n).fill(Infinity);\n  best[1 * n + 0] = 0;\n  for (let mask = 1; mask < FULL; mask++) {\n    if (!(mask & 1)) continue; // 0번에서 출발한 경로만 본다.\n    for (let v = 0; v < n; v++) {\n      const here = best[mask * n + v];\n      if (here === Infinity) continue;\n      for (let w = 0; w < n; w++) {\n        if (mask & (1 << w)) continue; // 이미 들른 곳\n        const next = (mask | (1 << w)) * n + w;\n        const cost = here + dist[v][w];\n        if (cost < best[next]) best[next] = cost;\n      }\n    }\n  }\n  // 모두 들른 뒤 0번으로 돌아온다.\n  let answer = Infinity;\n  for (let v = 1; v < n; v++) answer = Math.min(answer, best[(FULL - 1) * n + v] + dist[v][0]);\n  return answer;\n}";
const fenwickAnswer =
  "function solution(tension, queries) {\n  const n = tension.length;\n  // 펜윅 트리(1부터 셈): tree[i]는 i의 마지막 1비트만큼의 구간 합을 맡는다.\n  const tree = new Float64Array(n + 1);\n  const add = (i, delta) => {\n    for (i++; i <= n; i += i & -i) tree[i] += delta;\n  };\n  const prefix = (i) => {\n    let sum = 0;\n    for (i++; i > 0; i -= i & -i) sum += tree[i];\n    return sum;\n  };\n  const value = [...tension];\n  value.forEach((v, i) => add(i, v));\n  let total = 0;\n  for (const [kind, x, y] of queries) {\n    if (kind === 'set') {\n      add(x, y - value[x]); // 바뀐 만큼만 더한다.\n      value[x] = y;\n    } else {\n      total += prefix(y) - (x > 0 ? prefix(x - 1) : 0);\n    }\n  }\n  return total;\n}";
const kmpAnswer =
  "function solution(text, pattern) {\n  // fail[i] = pattern[0..i]의 접두사이면서 접미사인 가장 긴 길이(자기 자신 제외)\n  const fail = new Array(pattern.length).fill(0);\n  for (let i = 1, k = 0; i < pattern.length; i++) {\n    while (k > 0 && pattern[i] !== pattern[k]) k = fail[k - 1];\n    if (pattern[i] === pattern[k]) k++;\n    fail[i] = k;\n  }\n  let count = 0;\n  for (let i = 0, k = 0; i < text.length; i++) {\n    // 어긋나면 이미 맞춘 부분 가운데 다시 쓸 수 있는 길이로 물러난다.\n    while (k > 0 && text[i] !== pattern[k]) k = fail[k - 1];\n    if (text[i] === pattern[k]) k++;\n    if (k === pattern.length) {\n      count++;\n      k = fail[k - 1]; // 겹치는 다음 등장을 이어서 찾는다.\n    }\n  }\n  return count;\n}";
const bannerAnswer =
  "function solution(heights) {\n  // 스택에는 높이가 오름차순인 막대의 위치를 둔다.\n  const stack = [];\n  let best = 0;\n  for (let i = 0; i <= heights.length; i++) {\n    const h = i === heights.length ? 0 : heights[i]; // 끝에 높이 0 막대를 두어 모두 꺼낸다.\n    while (stack.length > 0 && heights[stack[stack.length - 1]] >= h) {\n      const top = stack.pop();\n      // top 막대 높이로 펼칠 수 있는 폭: 스택의 이전 위치 다음부터 i 앞까지\n      const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;\n      best = Math.max(best, heights[top] * (i - left));\n    }\n    stack.push(i);\n  }\n  return best;\n}";
const joinAnswer =
  "function solution(weights) {\n  const n = weights.length;\n  // prefix[i] = 앞 i개의 무게 합. 구간 [i, j]를 하나로 만들 때 마지막 합치기 비용이 구간 합이다.\n  const prefix = [0];\n  for (const w of weights) prefix.push(prefix[prefix.length - 1] + w);\n  // cost[i][j] = i번부터 j번까지를 하나로 합치는 최소 비용\n  const cost = Array.from({ length: n }, () => new Array(n).fill(0));\n  for (let len = 2; len <= n; len++) {\n    for (let i = 0; i + len - 1 < n; i++) {\n      const j = i + len - 1;\n      let best = Infinity;\n      // 마지막에 [i, k]와 [k + 1, j]를 합친다고 보고 k를 모두 시도한다.\n      for (let k = i; k < j; k++) best = Math.min(best, cost[i][k] + cost[k + 1][j]);\n      cost[i][j] = best + prefix[j + 1] - prefix[i];\n    }\n  }\n  return n === 0 ? 0 : cost[0][n - 1];\n}";
const lineDist = Array.from({ length: 12 }, (_, i) =>
  Array.from({ length: 12 }, (_, j) => Math.abs(i - j)),
);
const ringDist = Array.from({ length: 12 }, (_, i) =>
  Array.from({ length: 12 }, (_, j) => (i === j ? 0 : j === (i + 1) % 12 ? 1 : 100)),
);
const flatDist = Array.from({ length: 12 }, (_, i) =>
  Array.from({ length: 12 }, (_, j) => (i === j ? 0 : 7)),
);
const ones = Array.from({ length: 50_000 }, () => 1);
const wholeSums = Array.from({ length: 50_000 }, () => ["sum", 0, 49_999]);
const interleaved = Array.from({ length: 50_000 }, (_, k) =>
  k % 2 === 0 ? ["set", k / 2, 2] : ["sum", 0, 49_999],
);
const manyA = "a".repeat(100_000);
const rising = Array.from({ length: 100_000 }, (_, i) => i + 1);

export const level5Problems: SeedProblem[] = [
  {
    slug: "reweave-pattern",
    title: "무늬 고쳐 짜기",
    level: 5,
    publishedAt: "2026-11-17T00:00:00.000Z",
    timeLimitMs: 3000,
    memoryLimitMb: 256,
    tags: ["DP", "문자열"],
    summary: "무늬 문자열을 다른 무늬로 바꾸는 데 필요한 최소 손질 횟수를 구합니다.",
    statement: doc(
      p(
        "직조공이 짜 둔 무늬 a를 주문받은 무늬 b로 고치려 합니다. 손질 한 번에 다음 가운데 하나를 할 수 있습니다.",
      ),
      ul(
        ["글자 하나를 아무 곳에 끼워 넣기"],
        ["글자 하나를 빼기"],
        ["글자 하나를 다른 글자로 바꾸기"],
      ),
      p("a를 b와 똑같이 만드는 데 필요한 손질 횟수의 최솟값을 돌려주세요."),
      h(3, "입력"),
      ul(
        [t("a", "code"), ": 지금 무늬 (영어 소문자, 길이 0 이상 1,000 이하)"],
        [t("b", "code"), ": 주문 무늬 (영어 소문자, 길이 0 이상 1,000 이하)"],
      ),
      h(3, "출력"),
      p("최소 손질 횟수"),
    ),
    starterCode: starter("a, b", "Math.abs(a.length - b.length)"),
    examples: [c(["knot", "note"], 2), c(["", "abc"], 3)],
    hiddenTests: [
      c(["", ""], 0),
      c(["abc", "abc"], 0),
      c(["abc", ""], 3),
      c(["a", "b"], 1),
      c(["thread", "dread"], 2),
      c(["loom", "bloom"], 1),
      c(["stitch", "switch"], 1),
      c(["abcdef", "azced"], 3),
      c(["wool", "flow"], 3),
      c(["a".repeat(1_000), "b".repeat(1_000)], 1_000),
      c(["ab".repeat(500), "ba".repeat(500)], 2),
      c(["a".repeat(1_000), "a".repeat(400)], 600),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("세 가지 손질의 비용이 모두 1입니다. 어떤 순서로 손질하든 최소 횟수만 구하면 됩니다."),
      ),
      step(
        "작은 문제로 나누기",
        p(
          "f(i, j) = a의 앞 i글자를 b의 앞 j글자로 바꾸는 최소 횟수라고 둡니다. 마지막 글자끼리 같으면 f(i−1, j−1), 다르면 빼기 f(i−1, j), 넣기 f(i, j−1), 바꾸기 f(i−1, j−1) 가운데 가장 작은 값 + 1입니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "knot → note: 맨 앞 k를 빼고(not), 끝에 e를 넣으면(note) 2번입니다. 표를 채우면 f(4, 4) = 2가 나옵니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(editAnswer),
        p("표 칸이 (|a| + 1) × (|b| + 1)개이므로 O(|a|·|b|), 한 줄만 남기면 공간은 O(|b|)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["f(i, 0) = i, f(0, j) = j(모두 빼거나 모두 넣기)로 첫 줄·첫 칸을 채웁니다."],
          [
            "1,000 × 1,000 표를 재귀로 채우면 호출 깊이가 2,000까지 깊어집니다. 반복문으로 채웁니다.",
          ],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "두 문자열의 앞부분끼리의 답을 표로 쌓아 올리는 2차원 DP입니다. 칸 (i, j)는 위·왼쪽·왼쪽 위 세 칸만 보면 되므로, 위에서 아래로 한 줄씩 채웁니다.",
        ),
      ],
      keyIdea: [
        p(
          "최적 손질에서 a와 b의 마지막 글자는 ① 짝이 되어 남거나(같으면 비용 0, 다르면 바꾸기 1), ② a의 것이 빠지거나, ③ b의 것이 새로 들어옵니다. 이 세 경우가 전부라 점화식이 완성됩니다.",
        ),
      ],
      time: "O(|a| × |b|)",
      space: "O(|b|)",
      complexityNote:
        "최대 100만 칸을 한 번씩 채웁니다. 이전 줄만 필요하므로 두 줄(또는 한 줄)로 메모리를 줄일 수 있습니다.",
      pitfalls: [
        "같은 글자일 때도 1을 더해 답이 커집니다.",
        "첫 줄·첫 칸을 0으로 채워 빈 문자열과의 거리를 틀립니다.",
        "메모 없는 재귀로 지수 시간이 걸립니다.",
      ],
      javascript: `${editAnswer}\n`,
    }),
    referenceSolution:
      "function solution(a, b) {\n  const m = a.length, n = b.length;\n  const d = Array.from({ length: m + 1 }, (_, i) => { const row = new Array(n + 1).fill(0); row[0] = i; return row; });\n  for (let j = 0; j <= n; j++) d[0][j] = j;\n  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)\n    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));\n  return d[m][n];\n}\n",
  },
  {
    slug: "tour-of-workshops",
    title: "공방 한 바퀴",
    level: 5,
    publishedAt: "2026-11-17T06:00:00.000Z",
    timeLimitMs: 3000,
    memoryLimitMb: 256,
    tags: ["DP", "비트마스크", "그래프"],
    summary: "모든 공방을 한 번씩 들르고 돌아오는 가장 짧은 납품 경로를 찾습니다.",
    statement: doc(
      p(
        "실 가게(0번)에서 출발해 공방 n − 1곳에 실을 납품하고 다시 가게로 돌아옵니다. 공방마다 정확히 한 번 들릅니다.",
      ),
      p(
        t("dist[i][j]", "code"),
        "는 i에서 j로 가는 거리입니다. 길이 일방통행일 수 있어 dist[i][j]와 dist[j][i]가 다를 수 있습니다. 가장 짧은 한 바퀴의 거리를 돌려주세요.",
      ),
      h(3, "입력"),
      ul([
        t("dist", "code"),
        ": n × n 정수 배열 (n은 1 이상 12 이하, dist[i][i] = 0, 나머지는 1 이상 1,000,000 이하)",
      ]),
      h(3, "출력"),
      p("가장 짧은 한 바퀴의 거리. 가게만 있으면(n = 1) 0입니다."),
    ),
    starterCode: starter("dist", "0"),
    examples: [
      c(
        [
          [
            [0, 3, 1, 5],
            [3, 0, 6, 2],
            [1, 6, 0, 4],
            [5, 2, 4, 0],
          ],
        ],
        10,
      ),
      c([[[0]]], 0),
    ],
    hiddenTests: [
      c(
        [
          [
            [0, 5],
            [7, 0],
          ],
        ],
        12,
      ),
      c(
        [
          [
            [0, 1, 10],
            [10, 0, 1],
            [1, 10, 0],
          ],
        ],
        3,
      ),
      c(
        [
          [
            [0, 4, 8, 2, 7],
            [3, 0, 5, 9, 1],
            [6, 2, 0, 4, 8],
            [5, 7, 3, 0, 6],
            [9, 1, 4, 2, 0],
          ],
        ],
        16,
      ),
      c([lineDist], 22),
      c([ringDist], 12),
      c([flatDist], 84),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "순서를 모두 시도하면 (n − 1)!가지로, n = 12면 약 4천만 가지입니다. 경로마다 길이를 더하면 너무 느립니다.",
        ),
      ),
      step(
        "상태를 줄이기",
        p(
          "지금까지의 '순서'는 중요하지 않고, '어디를 이미 들렀는지'와 '지금 어디 있는지'만 앞으로의 선택에 영향을 줍니다. 들른 곳은 비트 n개(비트마스크)로 나타냅니다.",
        ),
      ),
      step(
        "점화식",
        p(
          "best[mask][v] = 0에서 출발해 mask의 공방을 모두 들르고 v에 있는 최소 거리. 아직 안 들른 w로 가면 best[mask | w][w] = min(…, best[mask][v] + dist[v][w])입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(tourAnswer),
        p("상태 2ⁿ × n개마다 다음 공방 n곳을 보므로 O(2ⁿ × n²) ≈ 59만 × 12입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["마지막에 0번으로 돌아오는 거리를 더하지 않습니다."],
          ["거리가 비대칭이므로 dist[v][w]와 dist[w][v]를 섞어 쓰면 틀립니다."],
          ["n = 1이면 돌 곳이 없어 0입니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "외판원 순회 문제를 비트마스크 DP로 풉니다. '들른 집합 + 현재 위치'를 상태로 두고, 집합이 작은 것부터 큰 것으로 채워 나갑니다.",
        ),
      ],
      keyIdea: [
        p(
          "같은 집합을 들르고 같은 곳에 서 있다면, 거기까지 온 순서와 상관없이 앞으로의 최선은 같습니다. 그래서 (n − 1)!개의 순서를 2ⁿ × n개의 상태로 묶을 수 있습니다.",
        ),
      ],
      time: "O(2^n × n^2)",
      space: "O(2^n × n)",
      complexityNote:
        "n = 12면 상태가 4,096 × 12 = 49,152개, 전이는 약 59만 번입니다. 순열 완전 탐색(약 4천만 가지 × 12)보다 훨씬 빠릅니다.",
      pitfalls: [
        "출발점 0이 들어 있지 않은 mask까지 계산해 시간을 낭비하거나 잘못된 경로를 만듭니다.",
        "돌아오는 거리 dist[v][0]를 빠뜨립니다.",
        "Infinity 대신 큰 수를 쓰다가 더하면서 넘칩니다.",
      ],
      javascript: `${tourAnswer}\n`,
    }),
    referenceSolution:
      "function solution(dist) {\n  const n = dist.length;\n  const memo = new Map();\n  const go = (mask, v) => {\n    if (mask === (1 << n) - 1) return dist[v][0];\n    const key = mask * 16 + v;\n    if (memo.has(key)) return memo.get(key);\n    let best = Infinity;\n    for (let w = 0; w < n; w++) if (!(mask & (1 << w))) best = Math.min(best, dist[v][w] + go(mask | (1 << w), w));\n    memo.set(key, best);\n    return best;\n  };\n  return n === 1 ? 0 : go(1, 0);\n}\n",
  },
  {
    slug: "tension-queries",
    title: "장력 일지",
    level: 5,
    publishedAt: "2026-11-17T12:00:00.000Z",
    timeLimitMs: 3000,
    memoryLimitMb: 256,
    tags: ["세그먼트 트리", "펜윅 트리"],
    summary: "실 장력을 바꾸고 구간 합계를 재는 요청을 빠르게 처리합니다.",
    statement: doc(
      p(
        "베틀에 실 n가닥이 걸려 있고, i번 실의 장력은 tension[i]입니다. 공방장은 하루 동안 두 가지 요청을 차례로 처리합니다.",
      ),
      ul(
        [t('["set", i, v]', "code"), ": i번 실의 장력을 v로 바꿉니다."],
        [t('["sum", l, r]', "code"), ": l번부터 r번까지(양 끝 포함) 실의 장력 합계를 잽니다."],
      ),
      p("공방장은 잰 합계를 모두 더해 일지에 적습니다. 모든 sum 요청 결과를 더한 값을 돌려주세요."),
      h(3, "입력"),
      ul(
        [t("tension", "code"), ": 장력 배열 (길이 1 이상 50,000 이하, 각 0 이상 1,000 이하)"],
        [
          t("queries", "code"),
          ": 요청 배열 (1개 이상 50,000개 이하, 0 ≤ i < n, 0 ≤ v ≤ 1,000, 0 ≤ l ≤ r < n)",
        ],
      ),
      h(3, "출력"),
      p("모든 sum 결과의 합. sum 요청이 없으면 0입니다."),
      h(3, "제한"),
      p(
        "sum 요청마다 구간을 처음부터 더하면 최악에 25억 번 더하게 되어 시간 안에 끝나지 않습니다.",
      ),
    ),
    starterCode: starter("tension, queries", "0"),
    examples: [
      c(
        [
          [3, 1, 4, 1, 5],
          [
            ["sum", 0, 2],
            ["set", 1, 9],
            ["sum", 1, 3],
            ["sum", 4, 4],
          ],
        ],
        27,
      ),
      c([[7], [["set", 0, 2]]], 0),
    ],
    hiddenTests: [
      c([[0, 0, 0], [["sum", 0, 2]]], 0),
      c(
        [
          [5],
          [
            ["sum", 0, 0],
            ["set", 0, 0],
            ["sum", 0, 0],
          ],
        ],
        5,
      ),
      c(
        [
          [1, 2, 3, 4],
          [
            ["set", 3, 3],
            ["set", 3, 10],
            ["sum", 3, 3],
          ],
        ],
        10,
      ),
      c(
        [
          [2, 2, 2, 2],
          [
            ["sum", 1, 2],
            ["sum", 0, 3],
            ["set", 0, 1000],
            ["sum", 0, 0],
          ],
        ],
        1_012,
      ),
      c(
        [
          [9, 8, 7],
          [
            ["set", 2, 7],
            ["sum", 0, 1],
          ],
        ],
        17,
      ),
      c([ones, wholeSums], 2_500_000_000),
      c([ones, interleaved], 1_562_512_500),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "값 바꾸기와 구간 합이 섞여 있습니다. 누적 합 배열은 합은 O(1)이지만 값 하나를 바꾸면 O(n)을 다시 계산해야 합니다.",
        ),
      ),
      step(
        "작은 예로 따라가기",
        p(
          "[3, 1, 4, 1, 5]: 0~2 합은 8, 1번을 9로 바꾼 뒤 1~3 합은 9 + 4 + 1 = 14, 4~4 합은 5입니다. 일지에는 8 + 14 + 5 = 27을 적습니다.",
        ),
      ),
      step(
        "펜윅 트리",
        p(
          "tree[i]가 i의 마지막 1비트만큼의 구간 합을 맡게 하면, 값 바꾸기와 앞부분 합 구하기가 모두 O(log n)입니다. 구간 합은 prefix(r) − prefix(l − 1)입니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(fenwickAnswer),
        p("만들기 O(n log n), 요청마다 O(log n)으로 전체 O((n + q) log n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          ["set은 '더하기'가 아니라 '바꾸기'입니다. 지금 값과의 차이만큼 더해야 합니다."],
          ["결과가 25억까지 커질 수 있어도 2⁵³보다 작아 Number로 정확합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "점 갱신과 구간 합을 함께 빠르게 하는 자료구조가 필요합니다. 펜윅 트리(이진 인덱스 트리)나 세그먼트 트리가 둘 다 O(log n)을 줍니다. 구현이 짧은 펜윅 트리를 씁니다.",
        ),
      ],
      keyIdea: [
        p(
          "i & −i(마지막 1비트)만큼 위로 올라가며 더하고, 내려가며 모으면 각 위치가 log n개의 칸에만 들어갑니다. 바꾸기는 차이(delta)를 더하는 것으로 바꿉니다.",
        ),
      ],
      time: "O((n + q) log n)",
      space: "O(n)",
      complexityNote:
        "q는 요청 수입니다. 5만 + 5만 요청에 각 약 16단계라 수백만 번 연산이면 끝납니다.",
      pitfalls: [
        "set을 add(i, v)로 처리해 값이 바뀌지 않고 쌓입니다.",
        "펜윅 트리의 1부터 세는 인덱스와 문제의 0부터 세는 인덱스를 섞습니다.",
        "l = 0일 때 prefix(−1)을 부르며 잘못된 값이 섞입니다.",
      ],
      javascript: `${fenwickAnswer}\n`,
    }),
    referenceSolution:
      "function solution(tension, queries) {\n  const n = tension.length;\n  let size = 1;\n  while (size < n) size *= 2;\n  const seg = new Float64Array(2 * size);\n  tension.forEach((v, i) => { seg[size + i] = v; });\n  for (let i = size - 1; i > 0; i--) seg[i] = seg[2 * i] + seg[2 * i + 1];\n  let total = 0;\n  for (const [k, x, y] of queries) {\n    if (k === 'set') { let i = size + x; seg[i] = y; for (i >>= 1; i > 0; i >>= 1) seg[i] = seg[2 * i] + seg[2 * i + 1]; }\n    else { let s = 0; for (let l = x + size, r = y + size + 1; l < r; l >>= 1, r >>= 1) { if (l & 1) s += seg[l++]; if (r & 1) s += seg[--r]; } total += s; }\n  }\n  return total;\n}\n",
  },
  {
    slug: "pattern-search",
    title: "무늬 찾기",
    level: 5,
    publishedAt: "2026-11-17T18:00:00.000Z",
    timeLimitMs: 3000,
    memoryLimitMb: 256,
    tags: ["문자열", "KMP"],
    summary: "긴 직물에서 같은 무늬가 몇 번 나오는지 겹침까지 세어 셉니다.",
    statement: doc(
      p(
        "긴 직물에 짜인 무늬를 문자열 text로 적었습니다. 견본 무늬 pattern이 직물 안에 몇 번 나오는지 세려 합니다.",
      ),
      p("나오는 위치가 서로 겹쳐도 각각 셉니다(예: 'aaaa'에서 'aa'는 3번)."),
      h(3, "입력"),
      ul(
        [t("text", "code"), ": 직물 무늬 (영어 소문자, 길이 1 이상 100,000 이하)"],
        [t("pattern", "code"), ": 견본 무늬 (영어 소문자, 길이 1 이상 100,000 이하)"],
      ),
      h(3, "출력"),
      p("pattern이 text에 나오는 횟수. pattern이 더 길면 0입니다."),
      h(3, "제한"),
      p(
        "위치마다 처음부터 비교하면 'aaa…a'처럼 거의 맞다가 끝에서 어긋나는 경우 최악 O(n·m)이 되어 시간 안에 끝나지 않습니다.",
      ),
    ),
    starterCode: starter("text, pattern", "text.split(pattern).length - 1"),
    examples: [c(["knotknot", "not"], 2), c(["aaaa", "aa"], 3)],
    hiddenTests: [
      c(["abc", "abcd"], 0),
      c(["a", "a"], 1),
      c(["xyz", "y"], 1),
      c(["abcabcab", "cab"], 2),
      c(["abababa", "aba"], 3),
      c(["needle", "e"], 3),
      c([manyA, "a".repeat(50_000)], 50_001),
      c([manyA, `${"a".repeat(49_999)}b`], 0),
      c([`${"ab".repeat(50_000)}`, "abab"], 49_999),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p("겹치는 등장도 세므로 split이나 indexOf로 찾은 뒤 패턴 길이만큼 건너뛰면 덜 셉니다."),
      ),
      step(
        "어긋날 때 버리는 것",
        p(
          "위치마다 처음부터 비교하면, 직전에 맞춰 둔 글자를 모두 버립니다. 그런데 맞춰 둔 부분은 패턴의 앞부분과 같으므로, 패턴만 보고 '얼마나 다시 쓸 수 있는지' 미리 계산할 수 있습니다.",
        ),
      ),
      step(
        "실패 함수",
        p(
          "fail[i] = pattern[0..i]에서 접두사와 접미사가 같은 가장 긴 길이(자기 자신 제외). 어긋나면 맞춘 길이 k를 fail[k − 1]로 줄이고 다시 비교합니다. text의 위치는 뒤로 가지 않습니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(kmpAnswer),
        p("실패 함수 O(m), 찾기 O(n)으로 전체 O(n + m)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "찾은 뒤 k를 0으로 되돌리면 겹치는 등장('aaaa'의 'aa')을 놓칩니다. fail[k − 1]로 물러납니다.",
          ],
          ["패턴이 text보다 길면 0입니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "KMP 알고리즘을 씁니다. 패턴 스스로의 반복 구조(실패 함수)를 먼저 만든 뒤, text를 한 번 훑으며 맞춘 길이를 늘리거나 실패 함수로 줄입니다.",
        ),
      ],
      keyIdea: [
        p(
          "어긋난 순간 이미 맞춘 k글자는 pattern[0..k−1]과 같습니다. 그 가운데 접미사이면서 접두사인 가장 긴 부분만큼은 다시 비교하지 않아도 맞습니다.",
        ),
      ],
      time: "O(n + m)",
      space: "O(m)",
      complexityNote:
        "text 포인터는 앞으로만 가고, k가 줄어드는 횟수의 합은 늘어난 횟수를 넘지 못합니다(분할 상환). 실패 함수에 패턴 길이만큼 공간을 씁니다.",
      pitfalls: [
        "찾은 뒤 k = 0으로 초기화해 겹친 등장을 놓칩니다.",
        "while 대신 if로 한 번만 물러나 일부 등장을 놓칩니다.",
        "includes·indexOf를 위치마다 다시 불러 최악 O(n·m)이 됩니다.",
      ],
      javascript: `${kmpAnswer}\n`,
    }),
    referenceSolution:
      "function solution(text, pattern) {\n  const s = pattern + '#' + text;\n  const z = new Array(s.length).fill(0);\n  let count = 0;\n  for (let i = 1, l = 0, r = 0; i < s.length; i++) {\n    if (i < r) z[i] = Math.min(r - i, z[i - l]);\n    while (i + z[i] < s.length && s[z[i]] === s[i + z[i]]) z[i]++;\n    if (i + z[i] > r) { l = i; r = i + z[i]; }\n    if (i > pattern.length && z[i] === pattern.length) count++;\n  }\n  return count;\n}\n",
  },
  {
    slug: "tallest-banner",
    title: "가장 큰 현수막",
    level: 5,
    publishedAt: "2026-11-18T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["스택"],
    summary: "높이가 다른 기둥 위에 걸 수 있는 가장 넓은 직사각형 현수막을 찾습니다.",
    statement: doc(
      p(
        "너비 1인 기둥이 빈틈없이 일렬로 서 있고, i번 기둥의 높이는 heights[i]입니다. 기둥 앞에 직사각형 현수막을 걸려 합니다.",
      ),
      p(
        "현수막은 이어진 기둥 몇 개를 가로로 덮고, 덮은 기둥 가운데 가장 낮은 기둥보다 높을 수 없습니다. 걸 수 있는 현수막 넓이의 최댓값을 돌려주세요.",
      ),
      h(3, "입력"),
      ul([
        t("heights", "code"),
        ": 기둥 높이 배열 (길이 1 이상 100,000 이하, 각 0 이상 100,000 이하)",
      ]),
      h(3, "출력"),
      p("가장 큰 현수막 넓이"),
    ),
    starterCode: starter("heights", "Math.max(...heights)"),
    examples: [c([[3, 1, 3, 2, 2]], 6), c([[6, 0, 6]], 6)],
    hiddenTests: [
      c([[4]], 4),
      c([[0, 0]], 0),
      c([[1, 2, 3, 4, 5]], 9),
      c([[5, 4, 3, 2, 1]], 9),
      c([[2, 4, 2, 4, 2]], 10),
      c([Array.from({ length: 100_000 }, () => 7)], 700_000),
      c([rising], 2_500_050_000),
      c([[...rising].reverse()], 2_500_050_000),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "현수막의 높이는 덮은 구간의 최솟값입니다. 모든 구간을 보면 O(n²)이라 10만 개에서 50억 개 구간입니다.",
        ),
      ),
      step(
        "기둥마다 묻기",
        p(
          "'i번 기둥이 가장 낮은 기둥이 되는 가장 넓은 구간'은 왼쪽·오른쪽으로 i보다 낮은 첫 기둥 사이입니다. 기둥마다 이 폭 × 높이를 보면 답이 그 가운데 있습니다.",
        ),
      ),
      step(
        "단조 스택",
        p(
          "높이가 오름차순인 기둥 위치를 스택에 둡니다. 더 낮은 기둥이 오면, 스택에서 꺼내는 기둥은 오른쪽 경계가 지금 위치, 왼쪽 경계가 스택의 바로 아래 위치로 정해집니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(bannerAnswer),
        p("기둥마다 스택에 한 번 넣고 한 번 꺼내므로 O(n)입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "끝까지 읽은 뒤 스택에 남은 기둥도 처리해야 합니다. 맨 끝에 높이 0 기둥을 하나 더 둔 것처럼 하면 간단합니다.",
          ],
          ["넓이가 25억을 넘을 수 있지만 Number로 정확합니다."],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "기둥마다 '이 기둥을 높이로 쓰는 가장 넓은 현수막'을 구합니다. 그 폭은 양옆에서 처음 만나는 더 낮은 기둥이 정하므로, 단조 증가 스택으로 한 번에 구합니다.",
        ),
      ],
      keyIdea: [
        p(
          "스택에서 기둥이 꺼내지는 순간, 오른쪽 경계(지금 기둥)와 왼쪽 경계(스택에서 바로 아래 기둥)가 동시에 확정됩니다.",
        ),
      ],
      time: "O(n)",
      space: "O(n)",
      complexityNote:
        "각 기둥은 스택에 한 번 들어가고 한 번 나옵니다. 분할 정복도 가능하지만 최악 O(n²)입니다.",
      pitfalls: [
        "끝난 뒤 스택에 남은 기둥을 처리하지 않습니다.",
        "왼쪽 경계를 꺼낸 기둥 위치로 써서 폭을 좁게 셉니다. 스택에서 바로 아래 위치 + 1이 왼쪽 끝입니다.",
        "Math.max(...heights)처럼 기둥 하나만 보는 답으로는 넓은 현수막을 놓칩니다.",
      ],
      javascript: `${bannerAnswer}\n`,
    }),
    referenceSolution:
      "function solution(heights) {\n  const n = heights.length;\n  const left = new Array(n), right = new Array(n);\n  const st = [];\n  for (let i = 0; i < n; i++) { while (st.length && heights[st[st.length - 1]] >= heights[i]) st.pop(); left[i] = st.length ? st[st.length - 1] : -1; st.push(i); }\n  st.length = 0;\n  for (let i = n - 1; i >= 0; i--) { while (st.length && heights[st[st.length - 1]] >= heights[i]) st.pop(); right[i] = st.length ? st[st.length - 1] : n; st.push(i); }\n  let best = 0;\n  for (let i = 0; i < n; i++) best = Math.max(best, heights[i] * (right[i] - left[i] - 1));\n  return best;\n}\n",
  },
  {
    slug: "join-neighbors",
    title: "이웃끼리 잇기",
    level: 5,
    publishedAt: "2026-11-18T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["DP"],
    summary: "일렬로 놓인 실타래를 이웃끼리만 합쳐 하나로 만드는 최소 비용을 구합니다.",
    statement: doc(
      p(
        "실타래가 일렬로 놓여 있고, i번 타래의 무게는 weights[i]입니다. 한 번에 ",
        t("바로 옆에 있는 두 타래", "bold"),
        "만 합칠 수 있고, 비용은 두 타래 무게의 합입니다. 합친 타래는 그 자리에 남아 양옆과 다시 이웃이 됩니다.",
      ),
      p("모든 타래를 하나로 합치는 비용 합계의 최솟값을 돌려주세요."),
      h(3, "입력"),
      ul([t("weights", "code"), ": 무게 배열 (길이 1 이상 100 이하, 각 1 이상 1,000 이하)"]),
      h(3, "출력"),
      p("최소 비용 합계. 타래가 하나면 0입니다."),
    ),
    starterCode: starter("weights", "weights.reduce((a, b) => a + b, 0)"),
    examples: [c([[3, 4, 5]], 19), c([[10]], 0)],
    hiddenTests: [
      c([[1, 1]], 2),
      c([[1, 2, 3, 4]], 19),
      c([[4, 1, 1, 4]], 18),
      c([[7, 6, 5, 7, 5, 6]], 94),
      c([[1, 100, 1]], 203),
      c([[10, 1, 10, 1, 10]], 75),
      c([Array.from({ length: 64 }, () => 1)], 384),
      c([Array.from({ length: 100 }, () => 5)], 3_360),
    ],
    steps: [
      step(
        "문제 다시 읽기",
        p(
          "'실패 합치기'(상급)와 달리 이웃끼리만 합칠 수 있어, 가장 가벼운 두 개를 고르는 그리디가 통하지 않습니다.",
        ),
      ),
      step(
        "마지막 합치기부터 보기",
        p(
          "마지막 합치기는 왼쪽 덩어리 [i, k]와 오른쪽 덩어리 [k + 1, j]를 합치는 것이고, 비용은 구간 전체 무게입니다. 두 덩어리는 서로 독립인 같은 꼴의 작은 문제입니다.",
        ),
      ),
      step(
        "구간 DP",
        p(
          "cost[i][j] = min over k (cost[i][k] + cost[k + 1][j]) + (i..j 무게 합). 구간 길이가 짧은 것부터 채우고, 구간 합은 누적 합으로 O(1)에 구합니다.",
        ),
      ),
      step(
        "코드와 복잡도",
        codeBlock(joinAnswer),
        p("구간 O(n²)개마다 나누는 점 O(n)개를 보므로 O(n³) = 100만 번입니다."),
      ),
      step(
        "놓치기 쉬운 경우",
        ul(
          [
            "가장 가벼운 이웃 쌍부터 합치는 그리디는 [4, 1, 1, 4]에서는 맞지만 일반적으로 틀릴 수 있습니다. DP로 모든 나누는 점을 봅니다.",
          ],
          [
            "구간을 시작점 순서로 채우면 아직 계산하지 않은 짧은 구간을 쓰게 됩니다. 길이 순으로 채웁니다.",
          ],
        ),
      ),
    ],
    editorial: editorial({
      approach: [
        p(
          "구간 [i, j]를 하나로 만드는 최소 비용을 구간 DP로 구합니다. 마지막 합치기의 나누는 점 k를 모두 시도하고, 짧은 구간부터 채웁니다.",
        ),
      ],
      keyIdea: [
        p(
          "어떤 순서로 합치든 구간 [i, j]의 마지막 합치기 비용은 늘 구간 무게 합으로 같습니다. 그래서 '어디서 나누느냐'만 고르면 됩니다.",
        ),
      ],
      time: "O(n^3)",
      space: "O(n^2)",
      complexityNote:
        "n ≤ 100이므로 100만 번 안쪽입니다. 크누스 최적화를 쓰면 O(n²)까지 줄일 수 있습니다.",
      pitfalls: [
        "힙으로 가장 가벼운 두 타래를 합쳐 '이웃끼리' 조건을 어깁니다.",
        "구간 합을 매번 다시 더해 O(n⁴)이 됩니다.",
        "구간을 길이 순이 아니라 시작점 순으로 채워 아직 0인 칸을 씁니다.",
      ],
      javascript: `${joinAnswer}\n`,
    }),
    referenceSolution:
      "function solution(weights) {\n  const n = weights.length;\n  const memo = new Map();\n  const sum = (i, j) => { let s = 0; for (let k = i; k <= j; k++) s += weights[k]; return s; };\n  const go = (i, j) => {\n    if (i === j) return 0;\n    const key = i * 128 + j;\n    if (memo.has(key)) return memo.get(key);\n    let best = Infinity;\n    for (let k = i; k < j; k++) best = Math.min(best, go(i, k) + go(k + 1, j));\n    best += sum(i, j);\n    memo.set(key, best);\n    return best;\n  };\n  return go(0, n - 1);\n}\n",
  },
];
