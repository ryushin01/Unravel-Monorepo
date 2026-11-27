import { markdown } from "@unravel/domain";
import { bigInputs } from "./big-inputs";
import { codeBlock, doc, h, p, t, ul } from "./markdown";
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
  // 1.6.0: 처음부터 마크다운으로 쓴 문제(표·수식·코드 블록). 큰 입력은 big-inputs.ts.
  {
    slug: "free-passes",
    title: "무료 통행권",
    level: 5,
    publishedAt: "2026-11-23T00:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["그래프", "다익스트라", "상태 공간"],
    summary: "통행료를 k번까지 면제받을 수 있을 때 마지막 공방까지 가는 최소 비용을 구합니다.",
    statement: markdown(
      "공방 n곳이 양방향 유료 다리로 이어져 있습니다. 납품 담당자는 **무료 통행권 k장**을 갖고 있어, 다리를 건널 때 한 장을 써서 그 다리의 통행료를 내지 않을 수 있습니다. 0번 공방에서 n−1번 공방까지 가는 데 내는 통행료 합의 최솟값을 돌려주는 solution 함수를 완성하세요. 갈 수 없으면 −1입니다.\n\n### 입력\n\n- `n`: 공방 수 (1 이상 1,000 이하)\n- `roads`: `[a, b, toll]` 배열 (0개 이상 4,000개 이하, $1 \\le toll \\le 100$)\n- `k`: 통행권 수 (0 이상 5 이하)\n\n### 출력\n\n통행료 합의 최솟값, 갈 수 없으면 −1\n\n### 예\n\n0→1(10), 1→3(10), 0→2(1), 2→3(30), k = 1 → 0→2(1)로 가서 2→3에 통행권을 쓰면 1입니다.",
    ),
    starterCode: starter("n, roads, k", "-1"),
    examples: [
      c(
        [
          4,
          [
            [0, 1, 10],
            [1, 3, 10],
            [0, 2, 1],
            [2, 3, 30],
          ],
          1,
        ],
        1,
      ),
      c([3, [[0, 1, 5]], 2], -1),
    ],
    hiddenTests: [
      c([1, [], 0], 0),
      c([2, [[0, 1, 9]], 0], 9),
      c([2, [[0, 1, 9]], 3], 0),
      c(
        [
          5,
          [
            [0, 1, 4],
            [1, 2, 4],
            [2, 3, 4],
            [3, 4, 4],
          ],
          2,
        ],
        8,
      ),
      c(
        [
          5,
          [
            [0, 1, 1],
            [1, 4, 100],
            [0, 2, 50],
            [2, 4, 50],
          ],
          1,
        ],
        1,
      ),
      c(
        [
          4,
          [
            [0, 1, 3],
            [1, 2, 3],
            [2, 3, 3],
            [0, 3, 20],
          ],
          0,
        ],
        9,
      ),
      c([1000, bigInputs.passEdges, 1], 19),
      c([1000, bigInputs.passEdges, 0], 38),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "같은 공방이라도 통행권을 몇 장 썼는지에 따라 앞으로의 선택이 달라집니다. 그래서 '위치'만으로는 상태가 부족합니다.",
        ),
      },
      {
        title: "상태 그래프",
        body: markdown(
          "상태를 (공방, 쓴 통행권 수)로 늘리면 정점이 $n(k+1)$개인 그래프가 됩니다. 다리 하나는 두 종류 간선이 됩니다.\n\n| 선택 | 다음 상태 | 비용 |\n| --- | --- | ---: |\n| 통행료를 낸다 | (v, used) | toll |\n| 통행권을 쓴다 | (v, used + 1) | 0 |",
        ),
      },
      {
        title: "다익스트라",
        body: markdown(
          "비용이 모두 0 이상이라 이 상태 그래프에서 다익스트라를 그대로 쓸 수 있습니다. 답은 도착 공방의 모든 used 가운데 최솟값입니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(n, roads, k) {\n  // 상태 (공방, 쓴 무료 통행권 수)마다 최소 비용을 두는 다익스트라.\n  // 길 하나를 지날 때 '돈을 낸다' 또는 '통행권을 쓴다(비용 0, 통행권 +1)' 두 갈래로 퍼진다.\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, toll] of roads) {\n    adj[a].push([b, toll]);\n    adj[b].push([a, toll]);\n  }\n  const INF = Infinity;\n  const dist = Array.from({ length: n }, () => new Array(k + 1).fill(INF));\n  const heap = [];\n  const push = (cost, node, used) => {\n    heap.push([cost, node, used]);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (heap[parent][0] <= heap[i][0]) break;\n      [heap[parent], heap[i]] = [heap[i], heap[parent]];\n      i = parent;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        const l = i * 2 + 1;\n        const r = l + 1;\n        let small = i;\n        if (l < heap.length && heap[l][0] < heap[small][0]) small = l;\n        if (r < heap.length && heap[r][0] < heap[small][0]) small = r;\n        if (small === i) break;\n        [heap[small], heap[i]] = [heap[i], heap[small]];\n        i = small;\n      }\n    }\n    return top;\n  };\n  dist[0][0] = 0;\n  push(0, 0, 0);\n  while (heap.length > 0) {\n    const [cost, u, used] = pop();\n    if (cost > dist[u][used]) continue;\n    for (const [v, toll] of adj[u]) {\n      if (cost + toll < dist[v][used]) {\n        dist[v][used] = cost + toll;\n        push(cost + toll, v, used);\n      }\n      if (used < k && cost < dist[v][used + 1]) {\n        dist[v][used + 1] = cost;\n        push(cost, v, used + 1);\n      }\n    }\n  }\n  const answer = Math.min(...dist[n - 1]);\n  return answer === INF ? -1 : answer;\n}\n```\n\n정점 $V = n(k+1)$, 간선 $E = 2m(k+1)$이면 시간 $O(E \\log V)$, 공간 $O(V + E)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 통행권을 다 쓰지 않는 편이 나을 수도 있으니 마지막에 모든 used를 비교합니다.\n- 비용 0 간선이 있어도 다익스트라는 맞습니다(음수만 아니면 됨).",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "dist[공방][쓴 통행권 수]를 두고 최소 힙 다익스트라를 돌립니다. 다리마다 '통행료 내기'와 '통행권 쓰기' 두 전이를 시도합니다.",
      ),
      keyIdea: markdown(
        "선택에 따라 남는 자원(통행권)이 달라지는 최단 경로는, 자원을 상태에 넣어 그래프를 늘리면 보통의 최단 경로가 됩니다.",
      ),
      timeComplexity: "O(m · k · log(n · k))",
      spaceComplexity: "O(n · k + m)",
      complexityNote: "상태 n(k+1)개, 상태마다 인접 다리 수만큼 두 전이를 봅니다.",
      pitfalls: [
        "통행권을 가장 비싼 다리에 쓰는 그리디로 풀어 경로 선택과 함께 바뀌는 경우를 놓칩니다.",
        "dist를 공방별 하나만 두어 통행권이 남은 더 좋은 경로를 버립니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(n, roads, k) {\n  // 상태 (공방, 쓴 무료 통행권 수)마다 최소 비용을 두는 다익스트라.\n  // 길 하나를 지날 때 '돈을 낸다' 또는 '통행권을 쓴다(비용 0, 통행권 +1)' 두 갈래로 퍼진다.\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, toll] of roads) {\n    adj[a].push([b, toll]);\n    adj[b].push([a, toll]);\n  }\n  const INF = Infinity;\n  const dist = Array.from({ length: n }, () => new Array(k + 1).fill(INF));\n  const heap = [];\n  const push = (cost, node, used) => {\n    heap.push([cost, node, used]);\n    let i = heap.length - 1;\n    while (i > 0) {\n      const parent = (i - 1) >> 1;\n      if (heap[parent][0] <= heap[i][0]) break;\n      [heap[parent], heap[i]] = [heap[i], heap[parent]];\n      i = parent;\n    }\n  };\n  const pop = () => {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length > 0) {\n      heap[0] = last;\n      let i = 0;\n      while (true) {\n        const l = i * 2 + 1;\n        const r = l + 1;\n        let small = i;\n        if (l < heap.length && heap[l][0] < heap[small][0]) small = l;\n        if (r < heap.length && heap[r][0] < heap[small][0]) small = r;\n        if (small === i) break;\n        [heap[small], heap[i]] = [heap[i], heap[small]];\n        i = small;\n      }\n    }\n    return top;\n  };\n  dist[0][0] = 0;\n  push(0, 0, 0);\n  while (heap.length > 0) {\n    const [cost, u, used] = pop();\n    if (cost > dist[u][used]) continue;\n    for (const [v, toll] of adj[u]) {\n      if (cost + toll < dist[v][used]) {\n        dist[v][used] = cost + toll;\n        push(cost + toll, v, used);\n      }\n      if (used < k && cost < dist[v][used + 1]) {\n        dist[v][used + 1] = cost;\n        push(cost, v, used + 1);\n      }\n    }\n  }\n  const answer = Math.min(...dist[n - 1]);\n  return answer === INF ? -1 : answer;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(n, roads, k) {\n  const adj = Array.from({ length: n }, () => []);\n  for (const [a, b, w] of roads) { adj[a].push([b, w]); adj[b].push([a, w]); }\n  const dist = Array.from({ length: n }, () => Array(k + 1).fill(Infinity));\n  dist[0][0] = 0;\n  const heap = [[0, 0, 0]];\n  const up = (i) => { while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };\n  const down = (i) => { for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) return; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } };\n  while (heap.length) {\n    const top = heap[0];\n    const last = heap.pop();\n    if (heap.length) { heap[0] = last; down(0); }\n    const [d, u, used] = top;\n    if (d > dist[u][used]) continue;\n    for (const [v, w] of adj[u]) {\n      if (d + w < dist[v][used]) { dist[v][used] = d + w; heap.push([d + w, v, used]); up(heap.length - 1); }\n      if (used < k && d < dist[v][used + 1]) { dist[v][used + 1] = d; heap.push([d, v, used + 1]); up(heap.length - 1); }\n    }\n  }\n  const best = Math.min(...dist[n - 1]);\n  return best === Infinity ? -1 : best;\n}\n",
  },
  {
    slug: "dye-batches",
    title: "염색 일괄 작업",
    level: 5,
    publishedAt: "2026-11-23T06:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["세그먼트 트리", "지연 전파"],
    summary: "구간 전체에 염료를 더하고 구간 합을 재는 요청을 빠르게 처리합니다.",
    statement: markdown(
      '실 n가닥(0번부터)의 염료 양이 처음에는 모두 0입니다. 요청이 차례로 들어옵니다.\n\n- `["add", l, r, v]`: l번부터 r번까지 모든 가닥에 염료 v를 더합니다(v는 음수일 수 있음).\n- `["sum", l, r]`: l번부터 r번까지 염료 양의 합을 잽니다.\n\n모든 `sum` 요청의 답을 더한 값을 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `n`: 가닥 수 (1 이상 3,000 이하)\n- `ops`: 요청 배열 (0개 이상 4,000개 이하), $0 \\le l \\le r < n$, $|v| \\le 1{,}000$\n\n### 출력\n\n`sum` 답의 합\n\n### 예\n\nn = 5: add 1~3에 2 → [0,2,2,2,0], sum 0~4 = 6, add 0~1에 5 → [5,7,2,2,0], sum 1~2 = 9 → 합 15',
    ),
    starterCode: starter("n, ops", "0"),
    examples: [
      c(
        [
          5,
          [
            ["add", 1, 3, 2],
            ["sum", 0, 4],
            ["add", 0, 1, 5],
            ["sum", 1, 2],
          ],
        ],
        15,
      ),
      c([3, [["sum", 0, 2]]], 0),
    ],
    hiddenTests: [
      c(
        [
          1,
          [
            ["add", 0, 0, 7],
            ["sum", 0, 0],
          ],
        ],
        7,
      ),
      c(
        [
          4,
          [
            ["add", 0, 3, 1],
            ["add", 0, 3, 1],
            ["sum", 3, 3],
            ["sum", 0, 3],
          ],
        ],
        10,
      ),
      c(
        [
          6,
          [
            ["add", 2, 2, 9],
            ["sum", 0, 1],
            ["sum", 2, 5],
          ],
        ],
        9,
      ),
      c(
        [
          5,
          [
            ["add", 0, 4, 3],
            ["add", 1, 3, -2],
            ["sum", 0, 4],
            ["sum", 2, 2],
          ],
        ],
        10,
      ),
      c(
        [
          8,
          [
            ["add", 7, 7, 1000],
            ["add", 0, 6, 1],
            ["sum", 6, 7],
            ["sum", 0, 7],
          ],
        ],
        2008,
      ),
      c([3000, bigInputs.lazyOps], 48573732),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "구간 더하기를 가닥마다 하면 요청 하나에 $O(n)$입니다. 구간 갱신과 구간 질의를 모두 $O(\\log n)$에 하려면 **지연 전파(lazy propagation)**가 필요합니다.",
        ),
      },
      {
        title: "미뤄 두기",
        body: markdown(
          "노드 구간이 요청 구간에 완전히 들어가면, 노드 합에 $v \\times (\\text{구간 길이})$를 더하고 'v를 자식에게 아직 안 내렸다'고 `lazy`에 적어 둡니다. 자식까지 내려가지 않습니다.",
        ),
      },
      {
        title: "필요할 때 내리기",
        body: markdown(
          "나중에 그 노드의 자식을 봐야 할 때(구간이 걸칠 때)만 `lazy`를 두 자식에 나눠 적용하고 0으로 비웁니다(pushDown).",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          '```javascript\nfunction solution(n, ops) {\n  // 지연 전파 세그먼트 트리: 구간 전체에 더할 값은 노드에 미뤄 두었다가 필요할 때만 자식에게 내린다.\n  const sum = new Array(n * 4).fill(0);\n  const lazy = new Array(n * 4).fill(0);\n  function apply(node, lo, hi, value) {\n    sum[node] += value * (hi - lo + 1);\n    lazy[node] += value;\n  }\n  function pushDown(node, lo, hi) {\n    if (lazy[node] === 0) return;\n    const mid = (lo + hi) >> 1;\n    apply(node * 2, lo, mid, lazy[node]);\n    apply(node * 2 + 1, mid + 1, hi, lazy[node]);\n    lazy[node] = 0;\n  }\n  function add(node, lo, hi, left, right, value) {\n    if (right < lo || hi < left) return;\n    if (left <= lo && hi <= right) {\n      apply(node, lo, hi, value);\n      return;\n    }\n    pushDown(node, lo, hi);\n    const mid = (lo + hi) >> 1;\n    add(node * 2, lo, mid, left, right, value);\n    add(node * 2 + 1, mid + 1, hi, left, right, value);\n    sum[node] = sum[node * 2] + sum[node * 2 + 1];\n  }\n  function query(node, lo, hi, left, right) {\n    if (right < lo || hi < left) return 0;\n    if (left <= lo && hi <= right) return sum[node];\n    pushDown(node, lo, hi);\n    const mid = (lo + hi) >> 1;\n    return query(node * 2, lo, mid, left, right) + query(node * 2 + 1, mid + 1, hi, left, right);\n  }\n  let total = 0;\n  for (const [type, left, right, value] of ops) {\n    if (type === "add") add(1, 0, n - 1, left, right, value);\n    else total += query(1, 0, n - 1, left, right);\n  }\n  return total;\n}\n```\n\n요청마다 $O(\\log n)$, 공간 $O(n)$입니다. 펜윅 트리 두 개로 같은 일을 하는 방법도 있습니다.',
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 걸치는 노드에서 자식을 갱신한 뒤 `sum[node]`를 다시 계산해야 합니다.\n- 질의에서도 내려가기 전에 pushDown이 필요합니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "구간 합 세그먼트 트리에 lazy 배열을 더해, 완전히 덮인 노드에는 더할 값을 미뤄 두고 걸치는 노드를 지날 때만 자식에게 내립니다.",
      ),
      keyIdea: markdown(
        "구간 전체에 같은 값을 더하면 그 구간 합은 v × 길이만큼 늘어납니다. 자식 각각의 값은 필요해질 때까지 계산을 미룰 수 있습니다.",
      ),
      timeComplexity: "O((n + q) log n)",
      spaceComplexity: "O(n)",
      complexityNote: "갱신·질의 모두 트리 높이만큼의 노드에서만 일합니다.",
      pitfalls: [
        "lazy를 내리지 않고 자식을 읽어 예전 값으로 합을 계산합니다.",
        "구간 더하기를 원소마다 해서 O(n·q)로 느려집니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: 'function solution(n, ops) {\n  // 지연 전파 세그먼트 트리: 구간 전체에 더할 값은 노드에 미뤄 두었다가 필요할 때만 자식에게 내린다.\n  const sum = new Array(n * 4).fill(0);\n  const lazy = new Array(n * 4).fill(0);\n  function apply(node, lo, hi, value) {\n    sum[node] += value * (hi - lo + 1);\n    lazy[node] += value;\n  }\n  function pushDown(node, lo, hi) {\n    if (lazy[node] === 0) return;\n    const mid = (lo + hi) >> 1;\n    apply(node * 2, lo, mid, lazy[node]);\n    apply(node * 2 + 1, mid + 1, hi, lazy[node]);\n    lazy[node] = 0;\n  }\n  function add(node, lo, hi, left, right, value) {\n    if (right < lo || hi < left) return;\n    if (left <= lo && hi <= right) {\n      apply(node, lo, hi, value);\n      return;\n    }\n    pushDown(node, lo, hi);\n    const mid = (lo + hi) >> 1;\n    add(node * 2, lo, mid, left, right, value);\n    add(node * 2 + 1, mid + 1, hi, left, right, value);\n    sum[node] = sum[node * 2] + sum[node * 2 + 1];\n  }\n  function query(node, lo, hi, left, right) {\n    if (right < lo || hi < left) return 0;\n    if (left <= lo && hi <= right) return sum[node];\n    pushDown(node, lo, hi);\n    const mid = (lo + hi) >> 1;\n    return query(node * 2, lo, mid, left, right) + query(node * 2 + 1, mid + 1, hi, left, right);\n  }\n  let total = 0;\n  for (const [type, left, right, value] of ops) {\n    if (type === "add") add(1, 0, n - 1, left, right, value);\n    else total += query(1, 0, n - 1, left, right);\n  }\n  return total;\n}\n',
        },
      ],
    },
    referenceSolution:
      'function solution(n, ops) {\n  // 차분 펜윅 두 개로 구간 더하기·구간 합\n  const b1 = new Array(n + 1).fill(0), b2 = new Array(n + 1).fill(0);\n  const add = (b, i, v) => { for (i++; i <= n; i += i & -i) b[i] += v; };\n  const sum = (b, i) => { let s = 0; for (i++; i > 0; i -= i & -i) s += b[i]; return s; };\n  const rangeAdd = (l, r, v) => { add(b1, l, v); if (r + 1 < n) add(b1, r + 1, -v); add(b2, l, v * (l - 1)); if (r + 1 < n) add(b2, r + 1, -v * r); };\n  const prefix = (i) => sum(b1, i) * i - sum(b2, i);\n  let total = 0;\n  for (const op of ops) {\n    if (op[0] === "add") rangeAdd(op[1], op[2], op[3]);\n    else total += prefix(op[2]) - (op[1] > 0 ? prefix(op[1] - 1) : 0);\n  }\n  return total;\n}\n',
  },
  {
    slug: "fence-hull",
    title: "말뚝 울타리 넓이",
    level: 5,
    publishedAt: "2026-11-23T12:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["기하", "볼록 껍질"],
    summary: "모든 말뚝을 안에 두는 가장 작은 볼록 울타리의 넓이(2배)를 구합니다.",
    statement: markdown(
      "목장에 말뚝이 꽂혀 있고 좌표가 `[x, y]`로 주어집니다. 모든 말뚝을 안쪽이나 울타리 위에 두도록 고무줄을 감듯 둘러친 **가장 작은 볼록 울타리**의 넓이를 구하려고 합니다. 넓이의 **2배**(항상 정수)를 돌려주는 solution 함수를 완성하세요.\n\n### 입력\n\n- `points`: 좌표 배열 (0개 이상 3,000개 이하, 각 좌표 −1,000 이상 1,000 이하, 같은 좌표가 여러 번 나올 수 있음)\n\n### 출력\n\n울타리 넓이의 2배. 말뚝이 2개 이하이거나 모두 한 직선 위에 있으면 0입니다.\n\n### 예\n\n`(0,0) (4,0) (4,3) (0,3) (2,1)` → 울타리는 4 × 3 직사각형, 넓이 12의 2배인 24",
    ),
    starterCode: starter("points", "0"),
    examples: [
      c(
        [
          [
            [0, 0],
            [4, 0],
            [4, 3],
            [0, 3],
            [2, 1],
          ],
        ],
        24,
      ),
      c(
        [
          [
            [0, 0],
            [1, 1],
            [2, 2],
          ],
        ],
        0,
      ),
    ],
    hiddenTests: [
      c([[]], 0),
      c([[[3, 3]]], 0),
      c(
        [
          [
            [0, 0],
            [0, 0],
            [5, 0],
          ],
        ],
        0,
      ),
      c(
        [
          [
            [0, 0],
            [2, 0],
            [1, 3],
          ],
        ],
        6,
      ),
      c(
        [
          [
            [-2, -2],
            [2, -2],
            [2, 2],
            [-2, 2],
            [0, 0],
            [1, 1],
            [-1, 0],
          ],
        ],
        32,
      ),
      c(
        [
          [
            [0, 0],
            [5, 0],
            [10, 0],
            [10, 5],
            [10, 10],
            [0, 10],
            [5, 5],
          ],
        ],
        200,
      ),
      c([bigInputs.hullPoints], 7939968),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "고무줄 울타리는 **볼록 껍질**입니다. 껍질의 꼭짓점을 순서대로 구하면 신발끈 공식으로 넓이를 계산합니다.",
        ),
      },
      {
        title: "외적으로 방향 보기",
        body: markdown(
          "세 점 O, A, B에 대해\n\n$$\\text{cross}(O, A, B) = (A_x - O_x)(B_y - O_y) - (A_y - O_y)(B_x - O_x)$$\n\n가 양수면 왼쪽으로 꺾입니다(반시계).",
        ),
      },
      {
        title: "단조 사슬",
        body: markdown(
          "점을 x(같으면 y) 순으로 정렬해, 아래 사슬은 왼쪽부터, 위 사슬은 오른쪽부터 만듭니다. 새 점을 넣기 전에 마지막 두 점과 새 점이 왼쪽으로 꺾이지 않으면 마지막 점을 뺍니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(points) {\n  // 앤드루의 단조 사슬로 볼록 껍질을 만들고, 신발끈 공식으로 넓이의 2배(정수)를 구한다.\n  const sorted = points\n    .map(([x, y]) => [x, y])\n    .sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));\n  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);\n  const build = (list) => {\n    const chain = [];\n    for (const p of list) {\n      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 0) {\n        chain.pop();\n      }\n      chain.push(p);\n    }\n    chain.pop();\n    return chain;\n  };\n  const hull = [...build(sorted), ...build([...sorted].reverse())];\n  if (hull.length < 3) return 0;\n  let twice = 0;\n  for (let i = 0; i < hull.length; i++) {\n    const [x1, y1] = hull[i];\n    const [x2, y2] = hull[(i + 1) % hull.length];\n    twice += x1 * y2 - x2 * y1;\n  }\n  return Math.abs(twice);\n}\n```\n\n정렬 때문에 시간 $O(n \\log n)$, 공간 $O(n)$입니다. 신발끈 공식은 $2S = \\left|\\sum (x_i y_{i+1} - x_{i+1} y_i)\\right|$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 한 직선 위의 점들(외적 0)은 빼야 넓이 0인 껍질이 됩니다(`<= 0`에서 뺌).\n- 넓이 자체는 0.5 단위가 생기므로 2배를 정수로 돌려줍니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "앤드루의 단조 사슬로 볼록 껍질을 구하고, 껍질 꼭짓점에 신발끈 공식을 적용해 넓이의 2배를 계산합니다.",
      ),
      keyIdea: markdown(
        "정렬된 점을 훑으며 '오른쪽으로 꺾이면 뺀다'를 반복하면 스택에 껍질만 남습니다.",
      ),
      timeComplexity: "O(n log n)",
      spaceComplexity: "O(n)",
      complexityNote: "정렬 후 각 점은 사슬마다 최대 한 번 들어가고 한 번 빠집니다.",
      pitfalls: [
        "외적이 0인 점을 남겨 일직선 입력에서 엉뚱한 넓이가 나옵니다.",
        "넓이를 2로 나누어 소수가 생기거나 내림 처리로 틀립니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(points) {\n  // 앤드루의 단조 사슬로 볼록 껍질을 만들고, 신발끈 공식으로 넓이의 2배(정수)를 구한다.\n  const sorted = points\n    .map(([x, y]) => [x, y])\n    .sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));\n  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);\n  const build = (list) => {\n    const chain = [];\n    for (const p of list) {\n      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], p) <= 0) {\n        chain.pop();\n      }\n      chain.push(p);\n    }\n    chain.pop();\n    return chain;\n  };\n  const hull = [...build(sorted), ...build([...sorted].reverse())];\n  if (hull.length < 3) return 0;\n  let twice = 0;\n  for (let i = 0; i < hull.length; i++) {\n    const [x1, y1] = hull[i];\n    const [x2, y2] = hull[(i + 1) % hull.length];\n    twice += x1 * y2 - x2 * y1;\n  }\n  return Math.abs(twice);\n}\n",
        },
      ],
    },
    referenceSolution:
      'function solution(points) {\n  const pts = [...new Map(points.map((p) => [p[0] + "," + p[1], p])).values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]);\n  if (pts.length < 3) return 0;\n  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);\n  const lower = [], upper = [];\n  for (const p of pts) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }\n  for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }\n  const hull = lower.slice(0, -1).concat(upper.slice(0, -1));\n  let twice = 0;\n  for (let i = 0; i < hull.length; i++) { const [x1, y1] = hull[i], [x2, y2] = hull[(i + 1) % hull.length]; twice += x1 * y2 - x2 * y1; }\n  return Math.abs(twice);\n}\n',
  },
  {
    slug: "xor-spools",
    title: "가장 다른 두 실패 번호",
    level: 5,
    publishedAt: "2026-11-23T18:00:00.000Z",
    timeLimitMs: 2000,
    memoryLimitMb: 256,
    tags: ["트라이", "비트"],
    summary: "실패 번호 두 개를 골라 XOR한 값이 가장 크게 되는 경우를 찾습니다.",
    statement: markdown(
      "실패마다 0 이상 $2^{30}$ 미만의 번호가 있습니다. 서로 다른 실패 두 개를 골라 번호를 **XOR**했을 때 가장 큰 값을 돌려주는 solution 함수를 완성하세요. 실패가 2개 미만이면 0입니다.\n\n### 입력\n\n- `codes`: 정수 배열 (0개 이상 20,000개 이하, 각 값 $0 \\le c < 2^{30}$)\n\n### 출력\n\nXOR 최댓값\n\n### 예\n\n`[3, 10, 5, 25, 2, 8]` → `5 XOR 25 = 28`\n\n| 수 | 이진수 |\n| ---: | --- |\n| 5 | `00101` |\n| 25 | `11001` |\n| 28 | `11100` |",
    ),
    starterCode: starter("codes", "0"),
    examples: [c([[3, 10, 5, 25, 2, 8]], 28), c([[7]], 0)],
    hiddenTests: [
      c([[]], 0),
      c([[0, 0]], 0),
      c([[1, 2]], 3),
      c([[8, 8, 8]], 0),
      c([[1073741823, 0, 5]], 1073741823),
      c([[14, 70, 53, 83, 49, 91, 36, 80, 92, 51, 66, 70]], 127),
      c([bigInputs.xorMany], 1073700589),
    ],
    steps: [
      {
        title: "문제 다시 읽기",
        body: markdown(
          "모든 쌍을 보면 $n^2/2$ = 2억 번입니다. XOR은 **높은 비트가 1인 것이 무조건 더 큽니다**. 높은 비트부터 1이 되게 고르면 됩니다.",
        ),
      },
      {
        title: "이진 트라이",
        body: markdown(
          "수를 높은 비트부터 0·1 가지로 넣는 트라이를 만듭니다. 어떤 수 x와 XOR을 크게 하려면, 각 비트에서 x와 **반대 비트** 가지로 내려가야 그 비트가 1이 됩니다.",
        ),
      },
      {
        title: "한 번에 넣고 묻기",
        body: markdown(
          "앞에서부터 수를 보며, 이미 넣은 수들과의 최댓값을 묻고 나서 자신을 넣습니다. 그러면 서로 다른 두 수만 비교됩니다.",
        ),
      },
      {
        title: "코드와 복잡도",
        body: markdown(
          "```javascript\nfunction solution(codes) {\n  // 이진 트라이: 수를 높은 비트부터 넣고, 각 수마다 '반대 비트' 쪽으로 최대한 내려가 XOR을 키운다.\n  if (codes.length < 2) return 0;\n  const BITS = 29;\n  const zero = [0];\n  const one = [0];\n  const newNode = () => {\n    zero.push(0);\n    one.push(0);\n    return zero.length - 1;\n  };\n  newNode();\n  const insert = (value) => {\n    let node = 1;\n    for (let bit = BITS; bit >= 0; bit--) {\n      const child = (value >> bit) & 1 ? one : zero;\n      if (!child[node]) child[node] = newNode();\n      node = child[node];\n    }\n  };\n  const bestWith = (value) => {\n    let node = 1;\n    let result = 0;\n    for (let bit = BITS; bit >= 0; bit--) {\n      const wantOne = ((value >> bit) & 1) === 0;\n      const preferred = wantOne ? one : zero;\n      const other = wantOne ? zero : one;\n      if (preferred[node]) {\n        result |= 1 << bit;\n        node = preferred[node];\n      } else {\n        node = other[node];\n      }\n    }\n    return result;\n  };\n  insert(codes[0]);\n  let best = 0;\n  for (let i = 1; i < codes.length; i++) {\n    best = Math.max(best, bestWith(codes[i]));\n    insert(codes[i]);\n  }\n  return best;\n}\n```\n\n수마다 30비트를 내려가므로 시간 $O(30n)$, 공간 $O(30n)$입니다.",
        ),
      },
      {
        title: "놓치기 쉬운 경우",
        body: markdown(
          "- 수가 2개 미만이면 0입니다.\n- 반대 비트 가지가 없으면 같은 비트 가지로 내려가되 그 비트는 0입니다.\n- 비트 연산자는 32비트 부호 있는 정수를 쓰므로 $2^{30}$ 미만이면 안전합니다.",
        ),
      },
    ],
    editorial: {
      approach: markdown(
        "이진 트라이에 수를 하나씩 넣으며, 넣기 전에 트라이에서 반대 비트를 우선해 내려가 XOR 최댓값을 구합니다.",
      ),
      keyIdea: markdown(
        "XOR 최대화는 높은 비트부터의 그리디가 맞습니다. 높은 비트 1 하나가 아래 비트 전부보다 큽니다.",
      ),
      timeComplexity: "O(30 · n)",
      spaceComplexity: "O(30 · n)",
      complexityNote: "비트 수 30이 상수라 사실상 O(n)입니다. 노드는 최대 30n개입니다.",
      pitfalls: [
        "모든 쌍을 비교해 O(n²)으로 시간 초과가 납니다.",
        "자기 자신과 XOR(0)을 허용하거나, 낮은 비트부터 그리디해 틀립니다.",
      ],
      modelAnswers: [
        {
          language: "javascript",
          code: "function solution(codes) {\n  // 이진 트라이: 수를 높은 비트부터 넣고, 각 수마다 '반대 비트' 쪽으로 최대한 내려가 XOR을 키운다.\n  if (codes.length < 2) return 0;\n  const BITS = 29;\n  const zero = [0];\n  const one = [0];\n  const newNode = () => {\n    zero.push(0);\n    one.push(0);\n    return zero.length - 1;\n  };\n  newNode();\n  const insert = (value) => {\n    let node = 1;\n    for (let bit = BITS; bit >= 0; bit--) {\n      const child = (value >> bit) & 1 ? one : zero;\n      if (!child[node]) child[node] = newNode();\n      node = child[node];\n    }\n  };\n  const bestWith = (value) => {\n    let node = 1;\n    let result = 0;\n    for (let bit = BITS; bit >= 0; bit--) {\n      const wantOne = ((value >> bit) & 1) === 0;\n      const preferred = wantOne ? one : zero;\n      const other = wantOne ? zero : one;\n      if (preferred[node]) {\n        result |= 1 << bit;\n        node = preferred[node];\n      } else {\n        node = other[node];\n      }\n    }\n    return result;\n  };\n  insert(codes[0]);\n  let best = 0;\n  for (let i = 1; i < codes.length; i++) {\n    best = Math.max(best, bestWith(codes[i]));\n    insert(codes[i]);\n  }\n  return best;\n}\n",
        },
      ],
    },
    referenceSolution:
      "function solution(codes) {\n  let best = 0;\n  if (codes.length < 2) return 0;\n  // 비트마다 접두사 집합으로 답의 비트를 높은 쪽부터 정한다.\n  let mask = 0;\n  for (let bit = 29; bit >= 0; bit--) {\n    mask |= 1 << bit;\n    const prefixes = new Set(codes.map((c) => c & mask));\n    const want = best | (1 << bit);\n    for (const p of prefixes) if (prefixes.has(p ^ want)) { best = want; break; }\n  }\n  return best;\n}\n",
  },
];
