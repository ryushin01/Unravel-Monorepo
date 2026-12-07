// Lv.5 최상급 문제 20개입니다. 세그먼트 트리, 문자열 알고리즘(KMP·최소 회전), 비트마스크 동적 계획법,
// 기하(볼록 껍질·넓이 합집합), 강한 연결 요소·다리, 이분 매칭, 행렬 거듭제곱, 오프라인 질의를 다룹니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 기대값은 손으로 적었고, level-5.test.ts가 기준 풀이·모범 답안·해설 코드로 모두 다시 확인합니다.
import { buildProblems, c } from "./shared";

// 큰 입력은 식으로 만들고, 답을 식으로 알 수 있는 모양만 씁니다.
// 1, 2, …, 20,000: i번부터 끝까지의 최솟값은 i + 1. i = 0 … 499를 물으면 합은 500 × 501 ÷ 2
const risingTensions = Array.from({ length: 20_000 }, (_, i) => i + 1);
const tailMinOps = Array.from({ length: 500 }, (_, i) => ["min", i, 19_999]);
// 전체 구간에 1을 200번 더한 뒤 전체 합(20,000 × 200)과 첫 칸(200)을 묻는다
const layerOps = [
  ...Array.from({ length: 200 }, () => ["add", 0, 19_999, 1]),
  ["sum", 0, 19_999],
  ["sum", 0, 0],
];
// 다음 공방으로 가는 길만 1이고 나머지는 100인 공방 12곳: 고리를 따라 한 바퀴 도는 12가 최소
const ringTour = Array.from({ length: 12 }, (_, i) =>
  Array.from({ length: 12 }, (_, j) => (i === j ? 0 : j === (i + 1) % 12 ? 1 : 100)),
);
// 0 … 99 격자의 모든 점: 볼록 껍질은 99 × 99 정사각형
const gridPosts = Array.from({ length: 10_000 }, (_, i) => [i % 100, Math.floor(i / 100)]);
// 20,000, 19,999, …, 1: 모든 쌍이 뒤집혀 있다
const falling = Array.from({ length: 20_000 }, (_, i) => 20_000 - i);
// 한 줄로 이어진 계보: i번의 부모가 i − 1번
const lineage = Array.from({ length: 20_000 }, (_, i) => i - 1);
// 장인 i가 베틀 i와 i + 1을 다룰 수 있다(끝은 0번으로 이어짐): 모두 짝지을 수 있다
const ringSkills = Array.from({ length: 300 }, (_, i) => [i, (i + 1) % 300]);
// 한 방향 고리와 한 방향 줄
const oneWayRing = Array.from({ length: 20_000 }, (_, i) => [i, (i + 1) % 20_000]);
const oneWayLine = Array.from({ length: 999 }, (_, i) => [i, i + 1]);
// 양방향 줄과 고리
const chainLinks = Array.from({ length: 19_999 }, (_, i) => [i, i + 1]);
const ringLinks = Array.from({ length: 20_000 }, (_, i) => [i, (i + 1) % 20_000]);
// 짝수 줄은 빈 바닥, 홀수 줄은 모두 벽인 51줄: 벽 줄 25개를 하나씩 뚫어야 한다
const stripedFloor = Array.from({ length: 51 }, (_, r) => (r % 2 === 0 ? "." : "#").repeat(50));
// 색이 0 … 99로 되풀이되는 실 20,000가닥: 길이 100인 구간에는 언제나 100가지 색이 있다
const cycleColors = Array.from({ length: 20_000 }, (_, i) => i % 100);
const windowQueries = Array.from({ length: 2_000 }, (_, i) => [i, i + 99]);
// 모두 1인 쉼터 20,000곳, 100칸까지 건너뛸 수 있다: 첫 곳 + ⌈19,999 ÷ 100⌉ = 201
const flatStops = new Array<number>(20_000).fill(1);
// 베틀 2,000대를 한 줄로 이은 뒤 끝에서부터 50개를 차례로 끊는다: 끊을 때마다 덩어리가 하나씩 는다
const shortChain = Array.from({ length: 1_999 }, (_, i) => [i, i + 1]);
const tailCuts = Array.from({ length: 50 }, (_, i) => 1_998 - i);
const tailCounts = Array.from({ length: 50 }, (_, i) => i + 2);
// 가로로 1씩 밀려 겹친 2 × 1 천 200장: 합치면 201 × 1
const slidCloths = Array.from({ length: 200 }, (_, i) => [i, 0, i + 2, 1]);

export const level5Problems = buildProblems(5, [
  {
    slug: "tension-log",
    title: "장력 기록부",
    tags: ["세그먼트 트리", "자료 구조"],
    summary: "값을 고치면서 구간의 최솟값을 여러 번 묻습니다.",
    story:
      '베틀의 날실마다 장력을 재어 적어 둡니다. 실을 조일 때마다 한 가닥의 값이 바뀌고, 틈틈이 \'몇 번부터 몇 번까지 가운데 가장 느슨한 실의 장력\'을 확인합니다.\n\n작업은 두 가지입니다.\n\n- `["set", i, v]`: `i`번 실의 장력을 `v`로 바꿉니다.\n- `["min", l, r]`: `l`번부터 `r`번까지(양 끝 포함)의 가장 작은 장력을 확인합니다.\n\n`min` 작업의 답을 **모두 더한 값**을 돌려주세요.',
    inputs: [
      "`tensions`: 장력 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 1,000,000 이하)",
      "`ops`: 작업 배열 (0개 이상 100,000개 이하)",
    ],
    output: "`min` 작업의 답을 모두 더한 값",
    params: "tensions, ops",
    fallback: "-1",
    examples: [
      c(
        [
          [5, 3, 8],
          [
            ["min", 0, 2],
            ["set", 1, 9],
            ["min", 0, 2],
          ],
        ],
        8,
      ),
      c([[4], [["min", 0, 0]]], 4),
    ],
    hidden: [
      c([[1, 2, 3], []], 0),
      c(
        [
          [7, 7, 7],
          [
            ["set", 0, 1],
            ["min", 1, 2],
            ["min", 0, 0],
          ],
        ],
        8,
      ),
      c(
        [
          [9, 4, 6, 2],
          [
            ["min", 0, 1],
            ["min", 2, 3],
            ["set", 3, 10],
            ["min", 2, 3],
            ["min", 0, 3],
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
      c([risingTensions, tailMinOps], 125_250),
    ],
    reread:
      "값이 바뀌지 않는다면 미리 계산해 둘 수 있지만, 중간에 값이 바뀝니다. 구간을 매번 훑으면 작업 수 × 길이만큼 걸립니다. **고치기와 묻기를 모두 빠르게** 하는 구조가 필요합니다.",
    trace:
      "`[5, 3, 8]`. 첫 `min`은 3입니다. 1번을 9로 바꾸면 `[5, 9, 8]`이 되고, 다음 `min`은 5입니다. 합은 8입니다.",
    plan: "**세그먼트 트리**는 구간을 절반씩 나눈 나무입니다. 잎에는 값 하나씩, 그 위 마디에는 두 자식의 최솟값을 적습니다. 값 하나를 고치면 그 잎에서 뿌리까지의 마디(약 log n개)만 다시 계산하면 되고, 구간을 물으면 그 구간을 덮는 마디 몇 개(약 2 log n개)만 보면 됩니다. 배열 하나에 `tree[i]`의 자식을 `tree[2i]`, `tree[2i + 1]`로 두면 잎은 `n`번부터 `2n − 1`번에 놓입니다.",
    edges: [
      "구간의 양 끝을 포함합니다. 반열린 구간으로 바꿀 때 오른쪽 끝에 1을 더합니다.",
      "값을 고친 뒤 부모들을 다시 계산하지 않으면 낡은 최솟값이 남습니다.",
    ],
    answer: `function solution(tensions, ops) {
  const n = tensions.length;
  // tree[n + i]가 i번 실의 값(잎)이고, tree[i]는 두 자식 tree[2i], tree[2i + 1]의 최솟값이다.
  const tree = new Array(2 * n).fill(Infinity);
  for (let i = 0; i < n; i++) tree[n + i] = tensions[i];
  // 잎에서 위로 올라가며 부모를 채운다. 1번이 뿌리다.
  for (let i = n - 1; i >= 1; i--) tree[i] = Math.min(tree[2 * i], tree[2 * i + 1]);

  let total = 0;
  for (const [kind, a, b] of ops) {
    if (kind === "set") {
      // 잎을 고치고, 부모를 따라 뿌리까지 올라가며 다시 계산한다.
      let i = a + n;
      tree[i] = b;
      // i >> 1은 2로 나눠 내림한 것, 곧 부모의 자리다.
      for (i >>= 1; i >= 1; i >>= 1) tree[i] = Math.min(tree[2 * i], tree[2 * i + 1]);
    } else {
      // [a, b]를 잎 자리의 반열린 구간 [left, right)로 바꾼다.
      let left = a + n;
      let right = b + n + 1;
      let lowest = Infinity;
      while (left < right) {
        // left가 오른쪽 자식(홀수)이면 부모는 구간 밖을 포함한다. 이 마디만 쓰고 옆으로 간다.
        if (left & 1) lowest = Math.min(lowest, tree[left++]);
        // right가 홀수이면 그 왼쪽 마디(right - 1)가 구간 안의 왼쪽 자식이다.
        if (right & 1) lowest = Math.min(lowest, tree[--right]);
        // 한 층 위로 올라간다.
        left >>= 1;
        right >>= 1;
      }
      total += lowest;
    }
  }
  return total;
}`,
    reference: `function solution(tensions, ops) {
  const values = [...tensions];
  let total = 0;
  for (const [kind, a, b] of ops) {
    if (kind === "set") values[a] = b;
    else {
      let lowest = Infinity;
      for (let i = a; i <= b; i++) if (values[i] < lowest) lowest = values[i];
      total += lowest;
    }
  }
  return total;
}`,
    approach:
      "값이 바뀌는 배열에서 구간의 최솟값·합 같은 것을 여러 번 물으면 세그먼트 트리를 씁니다. 고치기와 묻기가 모두 O(log n)입니다.",
    keyIdea:
      "구간을 절반씩 나눈 마디마다 그 구간의 답을 적어 둡니다. 고칠 때는 위로, 물을 때는 양 끝에서 위로 올라갑니다.",
    time: "O((n + q) log n)",
    space: "O(n)",
    note: "나무를 만드는 데 n, 작업 q개마다 log n이 듭니다.",
    pitfalls: [
      "묻을 때마다 구간을 훑어 큰 입력에서 시간 초과가 납니다.",
      "잎만 고치고 부모를 다시 계산하지 않습니다.",
      "오른쪽 끝을 포함하는지 빼는지 헷갈려 한 칸을 놓칩니다.",
    ],
  },
  {
    slug: "dye-layers",
    title: "겹겹이 물들이기",
    tags: ["세그먼트 트리", "느린 갱신"],
    summary: "구간 전체에 값을 더하면서 구간의 합을 여러 번 묻습니다.",
    story:
      '긴 천을 `n`칸으로 나누어 염료를 덧입힙니다. 칸마다 먹은 염료의 양은 처음에 0입니다.\n\n- `["add", l, r, v]`: `l`번부터 `r`번 칸까지 **모든 칸**에 염료를 `v`만큼 더합니다.\n- `["sum", l, r]`: `l`번부터 `r`번 칸까지 먹은 염료의 합을 확인합니다.\n\n`sum` 작업의 답을 **모두 더한 값**을 돌려주세요.',
    inputs: [
      "`n`: 칸 수 (1 이상 100,000 이하)",
      "`ops`: 작업 배열 (0개 이상 100,000개 이하, v는 1 이상 1,000 이하)",
    ],
    output: "`sum` 작업의 답을 모두 더한 값",
    params: "n, ops",
    fallback: "-1",
    examples: [
      c(
        [
          5,
          [
            ["add", 0, 2, 3],
            ["sum", 1, 3],
          ],
        ],
        6,
      ),
      c([1, [["sum", 0, 0]]], 0),
    ],
    hidden: [
      c([3, []], 0),
      c(
        [
          4,
          [
            ["add", 0, 3, 1],
            ["add", 1, 2, 2],
            ["sum", 0, 3],
            ["sum", 2, 2],
          ],
        ],
        11,
      ),
      c(
        [
          3,
          [
            ["add", 0, 0, 5],
            ["add", 2, 2, 7],
            ["sum", 0, 2],
            ["sum", 1, 1],
          ],
        ],
        12,
      ),
      c(
        [
          6,
          [
            ["add", 1, 4, 2],
            ["sum", 0, 5],
            ["add", 0, 5, 1],
            ["sum", 3, 5],
          ],
        ],
        15,
      ),
      c([20_000, layerOps], 4_000_200),
    ],
    reread:
      "앞 문제와 달리 **한 번에 여러 칸**을 고칩니다. 칸을 하나씩 고치면 구간 길이만큼 걸리므로, 고치는 일을 미뤄 두는 방법이 필요합니다.",
    trace: "5칸에 `add 0~2, 3`을 하면 `[3, 3, 3, 0, 0]`입니다. `sum 1~3`은 3 + 3 + 0 = 6입니다.",
    plan: "세그먼트 트리의 마디가 구간에 **완전히 들어가면**, 그 마디의 합만 `v × 칸 수`만큼 올리고 '아래 자식들에게 아직 전하지 않은 값'(`lazy`)으로 적어 둡니다. 나중에 그 마디 아래로 내려가야 할 때 비로소 자식에게 전합니다. 이것이 **느린 갱신**입니다. 필요할 때까지 일을 미루므로 작업 하나가 O(log n)에 끝납니다.",
    edges: [
      "아래로 내려가기 전에 반드시 미뤄 둔 값을 자식에게 전합니다.",
      "마디의 합을 올릴 때 `v`가 아니라 `v × 그 마디의 칸 수`를 더합니다.",
    ],
    answer: `function solution(n, ops) {
  // sum[node]: 이 마디가 맡은 구간의 합
  // lazy[node]: 이 마디의 모든 칸에 더해야 하는데 아직 자식에게 전하지 않은 값
  const sum = new Array(4 * n).fill(0);
  const lazy = new Array(4 * n).fill(0);

  // 미뤄 둔 값을 두 자식에게 전한다. node는 [lo, hi]를 맡고, mid에서 둘로 나뉜다.
  const pushDown = (node, lo, mid, hi) => {
    const pending = lazy[node];
    if (pending === 0) return;
    // 왼쪽 자식은 [lo, mid], 칸 수는 mid - lo + 1
    sum[2 * node] += pending * (mid - lo + 1);
    lazy[2 * node] += pending;
    // 오른쪽 자식은 [mid + 1, hi], 칸 수는 hi - mid
    sum[2 * node + 1] += pending * (hi - mid);
    lazy[2 * node + 1] += pending;
    lazy[node] = 0;
  };

  // [l, r]의 모든 칸에 value를 더한다.
  const add = (node, lo, hi, l, r, value) => {
    // 전혀 겹치지 않으면 할 일이 없다.
    if (r < lo || hi < l) return;
    // 이 마디가 통째로 들어가면 합만 올리고 자식에게는 미뤄 둔다.
    if (l <= lo && hi <= r) {
      sum[node] += value * (hi - lo + 1);
      lazy[node] += value;
      return;
    }
    const mid = (lo + hi) >> 1;
    pushDown(node, lo, mid, hi);
    add(2 * node, lo, mid, l, r, value);
    add(2 * node + 1, mid + 1, hi, l, r, value);
    // 자식이 바뀌었으니 이 마디의 합을 다시 계산한다.
    sum[node] = sum[2 * node] + sum[2 * node + 1];
  };

  // [l, r]의 합을 구한다.
  const query = (node, lo, hi, l, r) => {
    if (r < lo || hi < l) return 0;
    if (l <= lo && hi <= r) return sum[node];
    const mid = (lo + hi) >> 1;
    pushDown(node, lo, mid, hi);
    return query(2 * node, lo, mid, l, r) + query(2 * node + 1, mid + 1, hi, l, r);
  };

  let total = 0;
  for (const op of ops) {
    // 뿌리(1번 마디)는 전체 구간 [0, n - 1]을 맡는다.
    if (op[0] === "add") add(1, 0, n - 1, op[1], op[2], op[3]);
    else total += query(1, 0, n - 1, op[1], op[2]);
  }
  return total;
}`,
    reference: `function solution(n, ops) {
  const dye = new Array(n).fill(0);
  let total = 0;
  for (const op of ops) {
    if (op[0] === "add") for (let i = op[1]; i <= op[2]; i++) dye[i] += op[3];
    else for (let i = op[1]; i <= op[2]; i++) total += dye[i];
  }
  return total;
}`,
    approach:
      "구간을 통째로 고치고 구간을 묻는 문제는 느린 갱신 세그먼트 트리입니다. '완전히 덮이는 마디에서 멈추고, 나머지는 필요해질 때 한다'가 뼈대입니다.",
    keyIdea:
      "마디가 구간에 통째로 들어가면 합만 고치고 `lazy`에 적어 둡니다. 내려갈 일이 생기면 그때 자식에게 전합니다.",
    time: "O(q log n)",
    space: "O(n)",
    note: "작업마다 나무의 높이(log n)에 비례하는 마디만 건드립니다.",
    pitfalls: [
      "묻기(`query`)에서 미뤄 둔 값을 전하지 않고 내려갑니다.",
      "칸마다 더해 작업 하나가 O(n)이 됩니다.",
      "`lazy`를 전한 뒤 0으로 되돌리지 않아 두 번 더합니다.",
    ],
  },
  {
    slug: "motif-count",
    title: "무늬가 나타난 횟수",
    tags: ["문자열", "KMP"],
    summary: "긴 문자열에서 무늬가 몇 번 나타나는지 겹치는 경우까지 셉니다.",
    story:
      "긴 천의 땀을 한 글자씩 적은 문자열이 있습니다. 여기서 찾는 무늬가 **몇 번** 나타나는지 세려고 합니다. 겹쳐서 나타나는 경우도 저마다 셉니다(`aaaa`에서 `aa`는 3번).\n\n나타난 횟수를 돌려주세요.",
    inputs: [
      "`cloth`: 영문 소문자로 된 문자열 (길이 1 이상 200,000 이하)",
      "`motif`: 찾는 무늬 (길이 1 이상 200,000 이하)",
    ],
    output: "무늬가 나타난 횟수",
    params: "cloth, motif",
    fallback: "-1",
    examples: [c(["ababab", "aba"], 2), c(["aaaa", "aa"], 3)],
    hidden: [
      c(["abc", "d"], 0),
      c(["a", "a"], 1),
      c(["ab", "abc"], 0),
      c(["knotknotknot", "knotknot"], 2),
      c(["xyxyxyx", "xyx"], 3),
      c(["a".repeat(4_000), "a".repeat(2_000)], 2_001),
    ],
    reread:
      "시작 자리마다 무늬를 처음부터 비교하면, `aaaa…`에서 `aaa…`를 찾을 때 길이의 곱만큼 비교합니다. **이미 맞춰 본 글자를 다시 보지 않는** 방법이 필요합니다.",
    trace:
      "`ababab`에서 `aba`. 0번에서 `aba`가 맞습니다. 이때 방금 맞춘 `aba`의 끝 `a`는 무늬의 첫 `a`이기도 하므로, 처음부터 다시 시작하지 않고 '한 글자 맞은 상태'에서 이어 갑니다. 2번에서 다시 `aba`가 맞습니다. 2번입니다.",
    plan: "**KMP**는 무늬의 '접두사이면서 접미사인 가장 긴 부분'의 길이를 자리마다 미리 구해 둡니다(실패 함수). 비교하다 어긋나면, 지금까지 맞춘 부분의 끝이 무늬의 앞머리와 얼마나 겹치는지 알고 있으므로 그만큼은 맞춘 것으로 치고 이어 갑니다. 긴 문자열의 자리는 뒤로 돌아가지 않습니다.",
    edges: [
      "무늬를 찾은 뒤에도 실패 함수로 되돌아가 겹치는 경우를 이어서 찾습니다.",
      "무늬가 더 길면 0입니다.",
    ],
    answer: `function solution(cloth, motif) {
  const m = motif.length;
  // fail[i]: motif의 0번 ~ i번 글자에서, 앞머리와 끝부분이 같은 가장 긴 길이(전체는 제외)
  // 예: "abab"는 앞 "ab"와 끝 "ab"가 같으므로 fail[3] = 2
  const fail = new Array(m).fill(0);
  // k는 지금까지 맞춰 놓은 앞머리의 길이다.
  for (let i = 1, k = 0; i < m; i++) {
    // 어긋나면 더 짧은 앞머리로 물러난다.
    while (k > 0 && motif[i] !== motif[k]) k = fail[k - 1];
    if (motif[i] === motif[k]) k++;
    fail[i] = k;
  }

  let count = 0;
  // k는 무늬의 앞에서부터 몇 글자를 맞췄는지다. cloth의 자리 i는 앞으로만 간다.
  for (let i = 0, k = 0; i < cloth.length; i++) {
    // 어긋나면 처음부터가 아니라, 겹치는 만큼은 맞춘 것으로 치고 물러난다.
    while (k > 0 && cloth[i] !== motif[k]) k = fail[k - 1];
    if (cloth[i] === motif[k]) k++;
    if (k === m) {
      // 무늬 전체를 맞췄다.
      count++;
      // 겹쳐서 나타나는 다음 무늬를 찾도록, 끝부분이 앞머리와 겹치는 만큼만 남긴다.
      k = fail[k - 1];
    }
  }
  return count;
}`,
    reference: `function solution(cloth, motif) {
  let count = 0;
  for (let at = cloth.indexOf(motif); at !== -1; at = cloth.indexOf(motif, at + 1)) count++;
  return count;
}`,
    approach:
      "문자열 찾기를 O(n + m)에 하는 KMP 알고리즘입니다. 어긋났을 때 '어디까지는 다시 볼 필요가 없는지'를 무늬 자신에게서 미리 알아 둡니다.",
    keyIdea:
      "실패 함수 `fail[i]`는 어긋났을 때 물러날 자리를 알려 줍니다. 긴 문자열의 자리는 뒤로 가지 않습니다.",
    time: "O(n + m)",
    space: "O(m)",
    note: "`k`는 한 글자에 많아야 1 늘고, 줄어드는 횟수는 늘어난 횟수를 넘지 못합니다.",
    pitfalls: [
      "찾은 뒤 `k`를 0으로 되돌려 겹치는 경우를 놓칩니다.",
      "시작 자리마다 처음부터 비교해 O(n × m)이 됩니다.",
    ],
  },
  {
    slug: "workshop-tour",
    title: "공방 한 바퀴 돌기",
    tags: ["비트마스크", "동적 계획법"],
    summary: "모든 공방을 한 번씩 들르고 돌아오는 가장 짧은 길을 구합니다.",
    story:
      "0번 공방에서 출발해 **모든 공방을 정확히 한 번씩** 들르고 다시 0번으로 돌아오려고 합니다. `dist[i][j]`는 `i`번에서 `j`번으로 가는 거리이고, 가는 길과 오는 길의 거리가 다를 수 있습니다.\n\n한 바퀴 도는 가장 짧은 거리를 돌려주세요.",
    inputs: [
      "`dist`: 거리 2차원 배열 (공방 수 1 이상 12 이하, 각 값은 0 이상 10,000 이하, `dist[i][i]`는 0)",
    ],
    output: "한 바퀴 도는 가장 짧은 거리",
    params: "dist",
    fallback: "-1",
    examples: [
      c(
        [
          [
            [0, 1, 2],
            [1, 0, 3],
            [2, 3, 0],
          ],
        ],
        6,
      ),
      c(
        [
          [
            [0, 5],
            [5, 0],
          ],
        ],
        10,
      ),
    ],
    hidden: [
      c([[[0]]], 0),
      c(
        [
          [
            [0, 1, 9, 9],
            [9, 0, 1, 9],
            [9, 9, 0, 1],
            [1, 9, 9, 0],
          ],
        ],
        4,
      ),
      c(
        [
          [
            [0, 3, 4, 5],
            [3, 0, 6, 7],
            [4, 6, 0, 8],
            [5, 7, 8, 0],
          ],
        ],
        22,
      ),
      c(
        [
          [
            [0, 1, 10, 10],
            [1, 0, 1, 10],
            [10, 1, 0, 1],
            [10, 10, 1, 0],
          ],
        ],
        13,
      ),
      c([ringTour], 12),
    ],
    reread:
      "들르는 순서를 모두 만들어 보면 공방이 12곳일 때 11! ≈ 4천만 가지입니다. 하지만 '지금까지 **어느 공방들을** 들렀고 **지금 어디에** 있는가'만 알면 그 뒤의 최선은 같습니다. 들른 순서까지는 기억할 필요가 없습니다.",
    trace:
      "예시 1(공방 3곳). 0 → 1 → 2 → 0은 1 + 3 + 2 = 6, 0 → 2 → 1 → 0은 2 + 3 + 1 = 6입니다. 답은 6입니다.",
    plan: "들른 공방의 집합을 비트마스크로 나타냅니다. `best[visited][last]`를 '집합 visited를 들르고 지금 last에 있을 때까지의 최단 거리'로 둡니다. 아직 들르지 않은 공방 `next`로 가면 `best[visited | (1 << next)][next]`를 줄여 볼 수 있습니다. 모두 들른 뒤 0번으로 돌아오는 거리를 더한 값 가운데 가장 작은 것이 답입니다.",
    edges: [
      "공방이 하나면 움직일 필요가 없으므로 0입니다.",
      "마지막에 0번으로 돌아오는 거리를 더해야 합니다.",
      "가는 길과 오는 길의 거리가 다를 수 있습니다.",
    ],
    answer: `function solution(dist) {
  const n = dist.length;
  if (n === 1) return 0;
  // 집합의 가짓수. n = 3이면 1000(이진수) = 8가지
  const full = 1 << n;
  // best[visited][last]: 집합 visited의 공방을 모두 들르고 last에 서 있을 때까지의 최단 거리
  const best = Array.from({ length: full }, () => new Array(n).fill(Infinity));
  // 처음에는 0번만 들렀고(이진수 1) 0번에 서 있다.
  best[1][0] = 0;
  // 공방을 하나 더 들르면 집합의 수가 커지므로, 작은 수부터 차례로 보면 된다.
  for (let visited = 1; visited < full; visited++) {
    // 0번에서 출발하므로 0번이 빠진 집합은 볼 필요가 없다.
    if (!(visited & 1)) continue;
    for (let last = 0; last < n; last++) {
      const cost = best[visited][last];
      if (cost === Infinity) continue;
      for (let next = 0; next < n; next++) {
        // 이미 들른 공방이면 건너뛴다. & 연산으로 그 비트가 켜져 있는지 본다.
        if (visited & (1 << next)) continue;
        const grown = visited | (1 << next);
        const candidate = cost + dist[last][next];
        if (candidate < best[grown][next]) best[grown][next] = candidate;
      }
    }
  }
  // 모두 들른 뒤(full - 1) 마지막 공방에서 0번으로 돌아온다.
  let shortest = Infinity;
  for (let last = 1; last < n; last++) {
    shortest = Math.min(shortest, best[full - 1][last] + dist[last][0]);
  }
  return shortest;
}`,
    reference: `function solution(dist) {
  const n = dist.length;
  if (n === 1) return 0;
  const all = (1 << n) - 1;
  const memo = new Map();
  const go = (visited, at) => {
    if (visited === all) return dist[at][0];
    const key = visited * 16 + at;
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (let next = 1; next < n; next++) {
      if (visited & (1 << next)) continue;
      best = Math.min(best, dist[at][next] + go(visited | (1 << next), next));
    }
    memo.set(key, best);
    return best;
  };
  return go(1, 0);
}`,
    approach:
      "외판원 순회 문제를 '들른 집합 × 지금 위치'로 상태를 묶어 푸는 비트마스크 동적 계획법입니다. n!을 2ⁿ × n²으로 줄입니다.",
    keyIdea: "들른 **순서**는 버리고 들른 **집합**과 마지막 위치만 기억합니다.",
    time: "O(2^n × n^2)",
    space: "O(2^n × n)",
    note: "공방 12곳이면 4,096 × 144 ≈ 59만 번입니다.",
    pitfalls: [
      "모든 순서를 만들어 보아 시간 초과가 납니다.",
      "돌아오는 거리를 더하지 않습니다.",
      "`dist[next][last]`처럼 방향을 뒤집어 씁니다.",
    ],
  },
  {
    slug: "fence-area",
    title: "말뚝 울타리의 넓이",
    tags: ["기하", "볼록 껍질"],
    summary: "말뚝을 모두 감싸는 가장 작은 볼록한 울타리의 넓이를 구합니다.",
    story:
      "염색한 천을 말리는 마당에 말뚝이 박혀 있습니다. 말뚝을 **모두 감싸도록** 끈을 팽팽하게 둘러 울타리를 만듭니다.\n\n울타리 안쪽 넓이의 **2배**를 돌려주세요(좌표가 정수이면 넓이의 2배는 언제나 정수입니다). 말뚝이 한 줄로 늘어서 있거나 2개 이하이면 0입니다.",
    inputs: [
      "`posts`: `[x, y]` 배열 (1개 이상 100,000개 이하, 좌표는 -10,000 이상 10,000 이하의 정수, 같은 자리에 여러 개 있을 수 있음)",
    ],
    output: "볼록 껍질 넓이의 2배",
    params: "posts",
    fallback: "-1",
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
    hidden: [
      c([[[0, 0]]], 0),
      c(
        [
          [
            [0, 0],
            [2, 0],
            [0, 2],
          ],
        ],
        4,
      ),
      c(
        [
          [
            [0, 0],
            [2, 0],
            [1, 1],
            [2, 2],
            [0, 2],
          ],
        ],
        8,
      ),
      c(
        [
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
            [0, 0],
            [0, 1],
          ],
        ],
        8,
      ),
      c(
        [
          [
            [0, 0],
            [5, 0],
            [5, 5],
            [0, 5],
            [5, 0],
            [0, 0],
          ],
        ],
        50,
      ),
      c([gridPosts], 19_602),
    ],
    reread:
      "안쪽에 있는 말뚝은 울타리 모양에 영향을 주지 않습니다. **바깥쪽 말뚝만** 골라내는 것이 먼저이고, 그다음에 그 다각형의 넓이를 구합니다.",
    trace:
      "예시 1. 네 모서리 (0,0), (4,0), (4,3), (0,3)이 울타리가 되고 (2,1)은 안쪽입니다. 넓이는 4 × 3 = 12, 그 2배는 24입니다.",
    plan: "세 점 O, A, B의 **외적** `(A − O) × (B − O)`의 부호로 O → A → B가 왼쪽으로 도는지(양수), 오른쪽으로 도는지(음수), 한 줄인지(0)를 알 수 있습니다. 말뚝을 x좌표순으로 정렬해 왼쪽에서 오른쪽으로 훑으며, 끝의 세 점이 왼쪽으로 돌지 않으면 가운데 점을 버립니다. 이렇게 아래쪽 껍질을 만들고, 거꾸로 훑어 위쪽 껍질을 만듭니다. 넓이는 꼭짓점을 차례로 돌며 `x1·y2 − x2·y1`을 더하는 신발끈 공식으로 구합니다.",
    edges: [
      "한 줄로 늘어선 말뚝은 넓이가 0입니다.",
      "같은 자리의 말뚝과 변 위의 말뚝은 껍질에서 뺍니다(외적이 0일 때도 버림).",
    ],
    answer: `function solution(posts) {
  // x가 작은 순서로, x가 같으면 y가 작은 순서로 놓는다.
  const sorted = [...posts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  // 외적: o -> a -> b가 왼쪽(반시계)으로 돌면 양수, 오른쪽이면 음수, 한 줄이면 0
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  // 점들을 차례로 보며 "계속 왼쪽으로만 도는" 껍질의 절반을 만든다.
  const half = (points) => {
    const chain = [];
    for (const point of points) {
      // 끝의 두 점과 새 점이 왼쪽으로 돌지 않으면(오른쪽이거나 한 줄) 가운데 점은 껍질이 아니다.
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) {
        chain.pop();
      }
      chain.push(point);
    }
    // 마지막 점은 다른 절반의 첫 점과 같으므로 뺀다.
    chain.pop();
    return chain;
  };
  // 왼쪽 → 오른쪽으로 아래 껍질, 오른쪽 → 왼쪽으로 위 껍질
  const hull = [...half(sorted), ...half([...sorted].reverse())];
  // 신발끈 공식: 이웃한 꼭짓점끼리 x1*y2 - x2*y1을 모두 더하면 넓이의 2배가 된다.
  let twice = 0;
  for (let i = 0; i < hull.length; i++) {
    const [x1, y1] = hull[i];
    // 마지막 꼭짓점의 다음은 첫 꼭짓점이다.
    const [x2, y2] = hull[(i + 1) % hull.length];
    twice += x1 * y2 - x2 * y1;
  }
  return Math.abs(twice);
}`,
    reference: `function solution(posts) {
  const points = [...new Map(posts.map((p) => [p[0] + "," + p[1], p])).values()].sort(
    (a, b) => a[0] - b[0] || a[1] - b[1],
  );
  if (points.length < 3) return 0;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const far = (o, a) => (a[0] - o[0]) ** 2 + (a[1] - o[1]) ** 2;
  const start = points[0];
  const hull = [];
  let current = start;
  do {
    hull.push(current);
    let next = points[0] === current ? points[1] : points[0];
    for (const point of points) {
      if (point === current) continue;
      const turn = cross(current, next, point);
      if (turn < 0 || (turn === 0 && far(current, point) > far(current, next))) next = point;
    }
    current = next;
  } while (current !== start && hull.length <= points.length);
  let twice = 0;
  for (let i = 0; i < hull.length; i++) {
    const a = hull[i];
    const b = hull[(i + 1) % hull.length];
    twice += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(twice);
}`,
    approach:
      "점들을 감싸는 가장 작은 볼록 다각형(볼록 껍질)을 구한 뒤 넓이를 구합니다. 각도나 나눗셈 없이 외적의 부호만으로 방향을 판단하므로 정수 계산만으로 끝납니다.",
    keyIdea:
      "외적의 부호가 '왼쪽으로 도는가'를 알려 줍니다. 왼쪽으로 돌지 않게 만드는 점은 껍질에서 뺍니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "정렬이 n log n이고, 껍질을 만들 때 점마다 한 번 들어가고 많아야 한 번 나옵니다.",
    pitfalls: [
      "외적이 0인 경우(한 줄)를 남겨 변 위의 점이 껍질에 들어갑니다.",
      "각도를 실수로 계산해 반올림 오차가 생깁니다.",
      "아래 껍질만 만들고 위 껍질을 잇지 않습니다.",
    ],
  },
  {
    slug: "tangle-count",
    title: "엉킨 정도 세기",
    tags: ["분할 정복", "병합 정렬"],
    summary: "앞에 있는 값이 뒤의 값보다 큰 쌍이 몇 개인지 셉니다.",
    story:
      "실이 길이순으로 걸려 있어야 하는데 순서가 흐트러졌습니다. **앞에 걸린 실이 뒤에 걸린 실보다 긴** 쌍 하나하나를 '엉킴'이라고 부릅니다.\n\n엉킴이 모두 몇 개인지 돌려주세요.",
    inputs: [
      "`threads`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 1,000,000,000 이하)",
    ],
    output: "`i < j`이면서 `threads[i] > threads[j]`인 쌍의 수",
    params: "threads",
    fallback: "-1",
    examples: [c([[3, 1, 2]], 2), c([[1, 2, 3]], 0)],
    hidden: [
      c([[1]], 0),
      c([[2, 1]], 1),
      c([[3, 2, 1]], 3),
      c([[1, 3, 2, 3, 1]], 4),
      c([[5, 5, 5]], 0),
      c([falling], 199_990_000),
    ],
    reread: "모든 쌍을 확인하면 10만 개에서 50억 쌍입니다. 같은 길이는 엉킴이 아닙니다.",
    trace: "`[3, 1, 2]`. (3, 1)과 (3, 2)가 엉킴입니다. (1, 2)는 순서가 맞습니다. 2개입니다.",
    plan: "배열을 반으로 나누면 엉킴은 세 종류입니다. 왼쪽 반 안의 것, 오른쪽 반 안의 것, **왼쪽과 오른쪽에 걸친 것**. 앞의 둘은 재귀로 세고, 셋째는 두 반을 **정렬된 상태로 합치면서** 셉니다. 합칠 때 오른쪽 값을 먼저 꺼낸다면, 왼쪽에 아직 남아 있는 값은 모두 그보다 크므로 그 개수만큼이 엉킴입니다. 병합 정렬에 한 줄을 더한 것입니다.",
    edges: [
      "같은 값일 때는 왼쪽을 먼저 꺼내야 엉킴으로 세지 않습니다(`<=`).",
      "답이 20억을 넘을 수 있지만 JavaScript의 숫자는 2⁵³까지 정확합니다.",
    ],
    answer: `function solution(threads) {
  // 입력을 고치지 않도록 복사한다. buffer는 합칠 때 잠깐 쓰는 자리다.
  const items = [...threads];
  const buffer = new Array(items.length);
  let tangles = 0;
  // items의 [low, high) 구간을 정렬하면서 그 안의 엉킴을 센다.
  const sort = (low, high) => {
    // 한 개 이하이면 이미 정렬되어 있고 엉킴도 없다.
    if (high - low < 2) return;
    const mid = (low + high) >> 1;
    sort(low, mid);
    sort(mid, high);
    // 이제 [low, mid)와 [mid, high)는 저마다 정렬되어 있다. 둘을 합친다.
    let i = low;
    let j = mid;
    let k = low;
    while (i < mid && j < high) {
      if (items[i] <= items[j]) {
        // 왼쪽이 작거나 같다. 순서가 맞으므로 엉킴이 아니다.
        buffer[k++] = items[i++];
      } else {
        // 오른쪽 값이 더 작다. 왼쪽에 남은 값(mid - i개)은 모두 이 값보다 크고 앞에 있었다.
        buffer[k++] = items[j++];
        tangles += mid - i;
      }
    }
    // 한쪽에 남은 것을 그대로 옮긴다.
    while (i < mid) buffer[k++] = items[i++];
    while (j < high) buffer[k++] = items[j++];
    // 합친 결과를 제자리에 되돌려 놓는다.
    for (let t = low; t < high; t++) items[t] = buffer[t];
  };
  sort(0, items.length);
  return tangles;
}`,
    reference: `function solution(threads) {
  const rank = new Map([...new Set(threads)].sort((a, b) => a - b).map((value, i) => [value, i + 1]));
  const tree = new Array(rank.size + 1).fill(0);
  let tangles = 0;
  for (let i = threads.length - 1; i >= 0; i--) {
    const r = rank.get(threads[i]);
    for (let at = r - 1; at > 0; at -= at & -at) tangles += tree[at];
    for (let at = r; at <= rank.size; at += at & -at) tree[at]++;
  }
  return tangles;
}`,
    approach:
      "문제를 반으로 나누고, 반끼리 걸친 부분을 합치는 단계에서 처리하는 분할 정복입니다. 정렬된 두 반을 합칠 때 '한꺼번에 여러 쌍을 세는' 것이 요점입니다.",
    keyIdea: "오른쪽 값을 먼저 꺼내는 순간, 왼쪽에 남은 개수만큼 엉킴이 한꺼번에 세어집니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "병합 정렬과 같습니다. 층마다 n번, 층은 log n개입니다.",
    pitfalls: ["모든 쌍을 비교해 O(n²)이 됩니다.", "`<`로 비교해 같은 값을 엉킴으로 셉니다."],
  },
  {
    slug: "spool-ancestors",
    title: "실패 계보의 갈림목",
    tags: ["트리", "최소 공통 조상", "희소 배열"],
    summary: "트리에서 두 마디의 가장 가까운 공통 조상을 빠르게 찾습니다.",
    story:
      "염색 비법은 스승에게서 제자로 전해집니다. `parent[i]`는 `i`번 장인의 스승이고, 맨 처음 장인(0번)의 스승은 `-1`입니다. 스승의 번호는 언제나 제자의 번호보다 작습니다.\n\n두 장인의 비법이 **갈라져 나온 지점**, 곧 두 사람 모두의 윗대(자기 자신 포함)인 장인 가운데 가장 아랫대를 찾으려고 합니다.\n\n질문 `[a, b]`마다 그 장인의 번호를 구해 순서대로 담은 배열을 돌려주세요.",
    inputs: [
      "`parent`: 스승 번호 배열 (길이 1 이상 100,000 이하, `parent[0]`은 -1, `parent[i] < i`)",
      "`queries`: `[a, b]` 배열 (0개 이상 50개 이하)",
    ],
    output: "질문마다의 가장 가까운 공통 조상 번호 배열",
    params: "parent, queries",
    fallback: "[-1]",
    examples: [
      c(
        [
          [-1, 0, 0, 1, 1],
          [
            [3, 4],
            [3, 2],
          ],
        ],
        [1, 0],
      ),
      c([[-1], [[0, 0]]], [0]),
    ],
    hidden: [
      c(
        [
          [-1, 0, 1, 2],
          [
            [3, 1],
            [2, 3],
            [0, 3],
          ],
        ],
        [1, 2, 0],
      ),
      c(
        [
          [-1, 0, 0, 1, 1, 2, 2],
          [
            [3, 4],
            [5, 6],
            [3, 6],
            [4, 4],
            [1, 3],
          ],
        ],
        [1, 2, 0, 4, 1],
      ),
      c([[-1, 0], []], []),
      c(
        [
          [-1, 0, 0, 0],
          [
            [1, 2],
            [3, 3],
            [2, 0],
          ],
        ],
        [0, 3, 0],
      ),
      c(
        [
          lineage,
          [
            [19_999, 10_000],
            [5, 19_999],
            [0, 7],
          ],
        ],
        [10_000, 5, 0],
      ),
    ],
    reread:
      "한 사람이 다른 사람의 윗대이면 그 사람 자신이 답입니다. 한 칸씩 위로 올라가면 계보가 한 줄로 길 때 질문 하나에 10만 걸음이 걸립니다.",
    trace:
      "`[-1, 0, 0, 1, 1]`에서 3번과 4번의 스승은 모두 1번입니다. 답은 1입니다. 3번과 2번은 0번에서 갈라졌으므로 답은 0입니다.",
    plan: "`up[k][v]`를 'v에서 2^k대 위의 장인'으로 미리 구해 둡니다(`up[k][v] = up[k−1][up[k−1][v]]`). 그러면 어떤 높이든 2의 거듭제곱 걸음 몇 번으로 올라갈 수 있습니다. 먼저 두 사람의 **깊이를 맞추고**, 그다음 큰 걸음부터 '두 사람이 아직 다른 동안만' 함께 올라갑니다. 마지막에 한 칸 위가 답입니다.",
    edges: [
      "깊이를 맞춘 뒤 두 사람이 같으면 그 사람이 답입니다(한쪽이 다른 쪽의 윗대).",
      "뿌리의 윗대는 뿌리 자신으로 두어 범위를 벗어나지 않게 합니다.",
    ],
    answer: `function solution(parent, queries) {
  const n = parent.length;
  // 2^LOG >= n이 되는 가장 작은 LOG. 깊이는 n 미만이므로 이만큼의 걸음이면 충분하다.
  let LOG = 1;
  while (1 << LOG < n) LOG++;
  // depth[v]: 뿌리에서 v까지의 대수
  const depth = new Array(n).fill(0);
  // up[k][v]: v에서 2^k대 위의 장인. 뿌리(0번)의 윗대는 0번 자신으로 둔다.
  const up = Array.from({ length: LOG }, () => new Array(n).fill(0));
  // 스승의 번호가 더 작으므로 번호순으로 보면 스승의 깊이가 이미 정해져 있다.
  for (let v = 1; v < n; v++) {
    depth[v] = depth[parent[v]] + 1;
    up[0][v] = parent[v];
  }
  // 2^k대 위 = 2^(k-1)대 위의, 다시 2^(k-1)대 위
  for (let k = 1; k < LOG; k++) {
    for (let v = 0; v < n; v++) up[k][v] = up[k - 1][up[k - 1][v]];
  }
  return queries.map(([a, b]) => {
    // a가 더 깊은 쪽이 되게 맞바꾼다.
    if (depth[a] < depth[b]) [a, b] = [b, a];
    // 깊이 차이를 이진수로 보고, 켜진 비트마다 그만큼 a를 올린다.
    let gap = depth[a] - depth[b];
    for (let k = 0; gap > 0; k++, gap >>= 1) {
      if (gap & 1) a = up[k][a];
    }
    // 깊이를 맞췄더니 같은 사람이면, b가 a의 윗대였다.
    if (a === b) return a;
    // 큰 걸음부터, 올라가도 두 사람이 다를 때만 함께 올라간다.
    for (let k = LOG - 1; k >= 0; k--) {
      if (up[k][a] !== up[k][b]) {
        a = up[k][a];
        b = up[k][b];
      }
    }
    // 이제 둘은 갈림목 바로 아래에 있다. 한 칸 위가 답이다.
    return up[0][a];
  });
}`,
    reference: `function solution(parent, queries) {
  const depth = new Array(parent.length).fill(0);
  for (let v = 1; v < parent.length; v++) depth[v] = depth[parent[v]] + 1;
  return queries.map(([a, b]) => {
    while (depth[a] > depth[b]) a = parent[a];
    while (depth[b] > depth[a]) b = parent[b];
    while (a !== b) {
      a = parent[a];
      b = parent[b];
    }
    return a;
  });
}`,
    approach:
      "트리에서 '2의 거듭제곱 칸 위'를 미리 적어 두는 희소 배열(binary lifting)로 최소 공통 조상을 찾습니다. 준비에 n log n, 질문 하나에 log n입니다.",
    keyIdea:
      "깊이를 맞춘 뒤, '올라가도 서로 다른' 가장 큰 걸음만 골라 올라가면 갈림목 바로 아래에 닿습니다.",
    time: "O((n + q) log n)",
    space: "O(n log n)",
    note: "표의 크기가 n × log n이고, 질문마다 log n번 올라갑니다.",
    pitfalls: [
      "깊이를 맞추지 않고 함께 올라갑니다.",
      "같아지는 걸음까지 올라가 갈림목보다 위의 조상을 돌려줍니다.",
      "한 칸씩 올라가 한 줄로 긴 계보에서 느려집니다.",
    ],
  },
  {
    slug: "artisan-match",
    title: "장인과 베틀 짝짓기",
    tags: ["그래프", "이분 매칭"],
    summary: "장인마다 다룰 수 있는 베틀이 다를 때 가장 많은 장인을 베틀에 앉힙니다.",
    story:
      "베틀이 `looms`대 있고, 장인마다 **다룰 수 있는 베틀**이 정해져 있습니다. 베틀 한 대에는 한 명만 앉을 수 있고, 장인도 한 대만 맡습니다.\n\n베틀에 앉힐 수 있는 장인 수의 최댓값을 돌려주세요.",
    inputs: [
      "`looms`: 베틀 수 (1 이상 300 이하)",
      "`skills`: 장인마다 다룰 수 있는 베틀 번호 배열의 배열 (장인 0명 이상 300명 이하)",
    ],
    output: "짝지을 수 있는 장인 수의 최댓값",
    params: "looms, skills",
    fallback: "-1",
    examples: [c([2, [[0], [0, 1], [1]]], 2), c([1, [[0], [0]]], 1)],
    hidden: [
      c([3, []], 0),
      c([3, [[0, 1], [0], [1, 2]]], 3),
      c([2, [[], []]], 0),
      c([3, [[0], [0], [0]]], 1),
      c(
        [
          4,
          [
            [0, 1],
            [0, 1],
            [0, 1],
            [2, 3],
          ],
        ],
        3,
      ),
      c([3, [[0, 1, 2], [0], [0]]], 2),
      c([300, ringSkills], 300),
    ],
    reread:
      "앞에서부터 빈 베틀에 앉히기만 하면 뒤 사람이 앉을 자리를 막을 수 있습니다. 이미 앉은 사람에게 **다른 베틀로 옮겨 달라고** 할 수 있어야 합니다.",
    trace:
      "`[[0, 1], [0], [1, 2]]`. 0번 장인이 0번 베틀에 앉습니다. 1번 장인은 0번 베틀만 다룰 수 있으므로, 0번 장인에게 다른 베틀(1번)로 옮겨 달라고 하고 0번에 앉습니다. 2번 장인은 1번이 찼으므로 2번에 앉습니다. 3명 모두 앉았습니다.",
    plan: "장인을 한 명씩 앉혀 봅니다. 다룰 수 있는 베틀이 비어 있으면 앉고, 차 있으면 **그 베틀에 앉은 사람이 다른 베틀로 옮길 수 있는지**를 재귀로 물어봅니다. 옮길 수 있으면 자리를 넘겨받습니다. 한 사람을 앉히는 동안 같은 베틀을 두 번 묻지 않도록 표시합니다. 이렇게 '자리를 줄줄이 바꿔 한 명을 더 앉히는 길'을 증가 경로라고 합니다.",
    edges: [
      "한 장인을 앉힐 때마다 '물어본 베틀' 표시를 새로 만듭니다.",
      "다룰 수 있는 베틀이 없는 장인은 앉을 수 없습니다.",
    ],
    answer: `function solution(looms, skills) {
  // owner[loom]: 그 베틀에 앉은 장인. -1이면 비어 있다.
  const owner = new Array(looms).fill(-1);
  // artisan을 앉힐 수 있으면 true. asked는 이번 시도에서 이미 물어본 베틀이다.
  const seat = (artisan, asked) => {
    for (const loom of skills[artisan]) {
      // 이번 시도에서 이미 물어본 베틀은 다시 묻지 않는다(끝없이 도는 것을 막는다).
      if (asked[loom]) continue;
      asked[loom] = true;
      // 비어 있거나, 앉아 있던 사람이 다른 베틀로 옮길 수 있으면 이 자리를 차지한다.
      if (owner[loom] === -1 || seat(owner[loom], asked)) {
        owner[loom] = artisan;
        return true;
      }
    }
    return false;
  };
  let matched = 0;
  for (let artisan = 0; artisan < skills.length; artisan++) {
    // 장인마다 표시를 새로 만든다.
    if (seat(artisan, new Array(looms).fill(false))) matched++;
  }
  return matched;
}`,
    reference: `function solution(looms, skills) {
  const loomOf = new Array(skills.length).fill(-1);
  const owner = new Array(looms).fill(-1);
  let matched = 0;
  for (let start = 0; start < skills.length; start++) {
    const from = new Array(looms).fill(-2);
    const queue = [start];
    let free = -1;
    for (let head = 0; head < queue.length && free === -1; head++) {
      const artisan = queue[head];
      for (const loom of skills[artisan]) {
        if (from[loom] !== -2) continue;
        from[loom] = artisan;
        if (owner[loom] === -1) {
          free = loom;
          break;
        }
        queue.push(owner[loom]);
      }
    }
    if (free === -1) continue;
    matched++;
    for (let loom = free; loom !== -1; ) {
      const artisan = from[loom];
      const before = loomOf[artisan];
      owner[loom] = artisan;
      loomOf[artisan] = loom;
      loom = before;
    }
  }
  return matched;
}`,
    approach:
      "두 무리 사이의 짝을 가장 많이 만드는 이분 매칭입니다. '이미 맺은 짝을 바꿔서라도 한 쌍을 더 만들 수 있는가'를 한 명씩 시도합니다.",
    keyIdea: "자리가 찼으면 그 자리의 주인에게 '다른 곳으로 옮길 수 있나'를 재귀로 묻습니다.",
    time: "O(V × E)",
    space: "O(V + E)",
    note: "장인 V명마다 간선 E개를 많아야 한 번씩 봅니다.",
    pitfalls: [
      "빈 베틀에만 앉히는 탐욕법으로 답이 작게 나옵니다.",
      "표시를 장인마다 새로 만들지 않아 옮길 수 있는 경우를 놓칩니다.",
    ],
  },
  {
    slug: "closed-circles",
    title: "서로 오갈 수 있는 공방 묶음",
    tags: ["그래프", "강한 연결 요소"],
    summary: "한쪽 길만 있는 공방들을 서로 오갈 수 있는 묶음으로 나누어 그 수를 셉니다.",
    story:
      "공방 사이의 길은 **한쪽으로만** 다닐 수 있습니다. 두 공방이 **서로** 오갈 수 있으면(가는 길도, 돌아오는 길도 있으면) 같은 묶음입니다. 공방 하나도 그 자체로 묶음입니다.\n\n묶음이 모두 몇 개인지 돌려주세요.",
    inputs: [
      "`n`: 공방 수 (1 이상 100,000 이하)",
      "`roads`: `[출발, 도착]` 배열 (0개 이상 200,000개 이하)",
    ],
    output: "강한 연결 요소의 수",
    params: "n, roads",
    fallback: "-1",
    examples: [
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
            [2, 0],
          ],
        ],
        1,
      ),
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
          ],
        ],
        3,
      ),
    ],
    hidden: [
      c([1, []], 1),
      c(
        [
          4,
          [
            [0, 1],
            [1, 0],
            [2, 3],
            [3, 2],
          ],
        ],
        2,
      ),
      c(
        [
          5,
          [
            [0, 1],
            [1, 2],
            [2, 0],
            [2, 3],
            [3, 4],
          ],
        ],
        3,
      ),
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 1],
          ],
        ],
        2,
      ),
      c([2, [[0, 0]]], 2),
      c([20_000, oneWayRing], 1),
      c([1_000, oneWayLine], 1_000),
    ],
    reread:
      "갈 수만 있고 돌아올 수 없으면 다른 묶음입니다. `0 → 1 → 2`는 세 묶음이고, 여기에 `2 → 0`이 더해지면 한 묶음이 됩니다.",
    trace:
      "`0 → 1 → 2 → 0`, `2 → 3 → 4`. 0, 1, 2는 고리를 이루어 한 묶음입니다. 3과 4는 돌아오는 길이 없어 저마다 한 묶음입니다. 모두 3개입니다.",
    plan: "**코사라주 알고리즘**은 탐색을 두 번 합니다. 첫 번째로 원래 길을 따라 깊이 우선 탐색을 하며 **탐색이 끝난 순서**를 적습니다. 두 번째로 **길을 모두 뒤집은** 그래프에서, 늦게 끝난 공방부터 탐색을 시작합니다. 이때 한 번의 탐색으로 닿는 공방들이 정확히 한 묶음입니다. 공방이 10만 곳까지 한 줄로 이어질 수 있으므로 재귀 대신 스택을 직접 씁니다.",
    edges: [
      "재귀 깊이 우선 탐색은 긴 줄에서 호출 깊이 한도를 넘습니다.",
      "두 번째 탐색은 반드시 뒤집은 그래프에서, 늦게 끝난 순서로 합니다.",
    ],
    answer: `function solution(n, roads) {
  // forward: 원래 길, backward: 방향을 뒤집은 길
  const forward = Array.from({ length: n }, () => []);
  const backward = Array.from({ length: n }, () => []);
  for (const [from, to] of roads) {
    forward[from].push(to);
    backward[to].push(from);
  }

  // 1단계: 원래 길을 따라 깊이 우선 탐색을 하며, 탐색이 "끝난" 순서를 적는다.
  const seen = new Array(n).fill(false);
  const finished = [];
  for (let start = 0; start < n; start++) {
    if (seen[start]) continue;
    seen[start] = true;
    // 스택의 칸은 [공방, 다음에 볼 이웃의 자리]다. 재귀 호출을 직접 흉내 낸다.
    const stack = [[start, 0]];
    while (stack.length > 0) {
      const top = stack[stack.length - 1];
      const v = top[0];
      if (top[1] < forward[v].length) {
        // 아직 보지 않은 이웃이 있다. 자리를 하나 넘기고 그 이웃을 본다.
        const next = forward[v][top[1]++];
        if (!seen[next]) {
          seen[next] = true;
          stack.push([next, 0]);
        }
      } else {
        // 이웃을 다 봤다. 이 공방의 탐색이 끝났다.
        finished.push(v);
        stack.pop();
      }
    }
  }

  // 2단계: 늦게 끝난 공방부터, 뒤집은 길을 따라 탐색한다. 한 번에 닿는 곳이 한 묶음이다.
  const group = new Array(n).fill(-1);
  let groups = 0;
  for (let i = n - 1; i >= 0; i--) {
    const start = finished[i];
    if (group[start] !== -1) continue;
    group[start] = groups;
    const stack = [start];
    while (stack.length > 0) {
      const v = stack.pop();
      for (const next of backward[v]) {
        if (group[next] === -1) {
          group[next] = groups;
          stack.push(next);
        }
      }
    }
    groups++;
  }
  return groups;
}`,
    reference: `function solution(n, roads) {
  const forward = Array.from({ length: n }, () => []);
  const backward = Array.from({ length: n }, () => []);
  for (const [from, to] of roads) {
    forward[from].push(to);
    backward[to].push(from);
  }
  const assigned = new Uint8Array(n);
  const reach = (start, graph, mark, stamp) => {
    const stack = [start];
    mark[start] = stamp;
    while (stack.length) {
      for (const next of graph[stack.pop()]) {
        if (!assigned[next] && mark[next] !== stamp) {
          mark[next] = stamp;
          stack.push(next);
        }
      }
    }
  };
  const out = new Int32Array(n);
  const into = new Int32Array(n);
  let groups = 0;
  for (let v = 0; v < n; v++) {
    if (assigned[v]) continue;
    groups++;
    reach(v, forward, out, groups);
    reach(v, backward, into, groups);
    for (let w = 0; w < n; w++) if (out[w] === groups && into[w] === groups) assigned[w] = 1;
  }
  return groups;
}`,
    approach:
      "방향 그래프를 '서로 오갈 수 있는 묶음'(강한 연결 요소)으로 나눕니다. 코사라주는 탐색 두 번으로, 타잔은 한 번으로 해냅니다.",
    keyIdea:
      "원래 그래프에서 늦게 끝난 점부터 뒤집은 그래프를 탐색하면, 한 번의 탐색이 정확히 한 묶음만 훑습니다.",
    time: "O(V + E)",
    space: "O(V + E)",
    note: "탐색 두 번이 모두 점과 길을 한 번씩 봅니다.",
    pitfalls: [
      "방향을 무시하고 이어진 덩어리를 셉니다.",
      "두 번째 탐색도 원래 방향으로 합니다.",
      "재귀로 써서 긴 줄에서 호출 깊이 한도를 넘습니다.",
    ],
  },
  {
    slug: "first-rotation",
    title: "가장 앞서는 돌린 리본",
    tags: ["문자열", "최소 표현"],
    summary: "문자열을 돌려 가며 읽을 때 사전순으로 가장 앞서는 시작 자리를 찾습니다.",
    story:
      "둥글게 이어 붙인 리본에 글자가 수놓여 있습니다. 어느 자리에서 읽기 시작하느냐에 따라 다른 문자열이 됩니다.\n\n**사전순으로 가장 앞서는** 문자열이 되는 시작 자리(0부터)를 돌려주세요. 그런 자리가 여럿이면 가장 작은 번호입니다.",
    inputs: ["`ribbon`: 영문 소문자로 된 문자열 (길이 1 이상 200,000 이하)"],
    output: "사전순으로 가장 앞서는 회전의 시작 자리",
    params: "ribbon",
    fallback: "-1",
    examples: [c(["bca"], 2), c(["abab"], 0)],
    hidden: [
      c(["a"], 0),
      c(["ba"], 1),
      c(["aaaa"], 0),
      c(["cab"], 1),
      c(["dcba"], 3),
      c(["abcabc"], 0),
      c(["zzaz"], 2),
      c([`${"b".repeat(1_999)}a`], 1_999),
    ],
    reread:
      "`bca`를 0번, 1번, 2번에서 읽으면 `bca`, `cab`, `abc`입니다. 가장 앞서는 것은 2번에서 읽은 `abc`입니다.",
    trace:
      "`zzaz`. 후보 0번과 1번을 견줍니다. 첫 글자 z = z, 둘째 글자 z와 a에서 0번 쪽이 큽니다. 0번은 물론이고 0번에서 한 칸 뒤(1번)도 답이 될 수 없으므로 후보를 2번으로 건너뜁니다. 이제 후보 1번과 2번을 견주면 z > a이므로 1번을 버립니다. 남은 2번이 답입니다.",
    plan: "후보 두 자리 `i`, `j`를 두고, 두 회전이 **앞에서부터 k글자까지 같다**는 것을 유지합니다. k + 1번째에서 `i` 쪽이 크면, `i`부터 `i + k`까지 어느 자리에서 시작해도 `j` 쪽의 대응하는 자리보다 뒤서므로 **한꺼번에 k + 1칸을 버릴 수 있습니다**. 이렇게 건너뛰기 때문에 전체가 O(n)입니다.",
    edges: [
      "두 후보가 같은 자리가 되면 하나를 한 칸 옮깁니다.",
      "모든 글자가 같으면 0입니다.",
      "자리가 끝을 넘으면 처음으로 돌아갑니다(`% n`).",
    ],
    answer: `function solution(ribbon) {
  const n = ribbon.length;
  // i, j: 답 후보인 두 시작 자리. k: 두 회전이 앞에서부터 같은 글자 수
  let i = 0;
  let j = 1;
  let k = 0;
  while (i < n && j < n && k < n) {
    // 둥근 리본이므로 끝을 넘으면 처음으로 돌아간다.
    const a = ribbon[(i + k) % n];
    const b = ribbon[(j + k) % n];
    if (a === b) {
      // 아직 같다. 한 글자 더 견준다.
      k++;
      continue;
    }
    // 다른 글자를 만났다. 큰 쪽은 답이 아니고, 그 뒤 k칸에서 시작하는 회전도 답이 될 수 없다.
    if (a > b) i += k + 1;
    else j += k + 1;
    // 두 후보가 겹치면 하나를 옮겨 서로 다른 자리를 견주게 한다.
    if (i === j) j++;
    k = 0;
  }
  // 범위 안에 남은 쪽(더 작은 쪽)이 답이다.
  return Math.min(i, j);
}`,
    reference: `function solution(ribbon) {
  const n = ribbon.length;
  const doubled = ribbon + ribbon;
  let best = 0;
  for (let start = 1; start < n; start++) {
    let k = 0;
    while (k < n && doubled[start + k] === doubled[best + k]) k++;
    if (k < n && doubled[start + k] < doubled[best + k]) best = start;
  }
  return best;
}`,
    approach:
      "둥근 문자열의 '가장 작은 표현'을 찾는 문제입니다. 후보 둘을 견주다 어긋나면 진 쪽의 구간을 통째로 버리는 방법으로 선형 시간에 풉니다.",
    keyIdea:
      "k글자가 같고 그다음에서 `i` 쪽이 크면, `i`부터 `i + k`까지의 시작 자리는 모두 답이 아닙니다.",
    time: "O(n)",
    space: "O(1)",
    note: "`i + j + k`가 반복마다 늘어나고 3n을 넘지 않습니다.",
    pitfalls: [
      "모든 회전을 만들어 정렬해 O(n² log n)이 됩니다.",
      "어긋났을 때 한 칸만 옮겨 O(n²)이 됩니다.",
    ],
  },
  {
    slug: "digit-stitches",
    title: "자릿수 합이 맞는 땀 번호",
    tags: ["동적 계획법", "자릿수 DP"],
    summary: "범위 안에서 자릿수의 합이 k의 배수인 수가 몇 개인지 셉니다.",
    story:
      "땀에 번호가 붙어 있고, 번호의 **각 자리 숫자를 더한 값**이 `k`의 배수인 땀에만 구슬을 답니다.\n\n`lo`번부터 `hi`번까지(양 끝 포함) 구슬을 다는 땀이 몇 개인지 돌려주세요.",
    inputs: [
      "`lo`, `hi`: 번호의 범위 (0 ≤ lo ≤ hi ≤ 1,000,000,000,000,000)",
      "`k`: 나누는 수 (1 이상 100 이하)",
    ],
    output: "자릿수 합이 `k`의 배수인 수의 개수",
    params: "lo, hi, k",
    fallback: "-1",
    examples: [c([1, 20, 5], 3), c([10, 10, 1], 1)],
    hidden: [
      c([0, 0, 7], 1),
      c([0, 9, 3], 4),
      c([1, 100, 10], 9),
      c([1, 1000, 1], 1000),
      c([995, 1005, 2], 5),
      c([0, 999_999_999_999, 9], 111_111_111_112),
      c([1, 1_000_000_000_000_000, 3], 333_333_333_333_333),
    ],
    reread:
      "범위가 10¹⁵까지라 하나씩 셀 수 없습니다. 수를 **자리별로 만들어 가면서** 센다고 생각합니다. 그리고 `[lo, hi]`의 개수는 `(0부터 hi까지의 개수) − (0부터 lo − 1까지의 개수)`입니다.",
    trace:
      "1부터 20까지에서 k = 5. 자릿수 합이 5의 배수인 수는 5(5), 14(1 + 4), 19(1 + 9)로 3개입니다. 0도 자릿수 합이 0이라 배수이지만 범위 밖입니다.",
    plan: "상한 `limit`의 자릿수를 앞에서부터 봅니다. 수를 만들다 **어느 자리에서 limit보다 작은 숫자를 고르면**, 그 뒤 자리는 0부터 9까지 마음대로 고를 수 있습니다. 그래서 상태를 둘로 나눕니다. 지금까지 limit와 똑같이 온 '빠듯한' 길 하나(나머지 값만 기억)와, 이미 작아진 '자유로운' 길들(`free[r]` = 자릿수 합의 나머지가 r인 것의 개수). 자리마다 자유로운 길은 숫자 10가지로 뻗고, 빠듯한 길에서는 더 작은 숫자를 고르는 만큼 자유로운 길이 새로 생깁니다.",
    edges: [
      "0도 수입니다(자릿수 합 0은 모든 k의 배수).",
      "`lo`가 0이면 `count(−1)`은 0입니다.",
      "마지막에 빠듯한 길(= limit 자신)도 조건에 맞으면 셉니다.",
    ],
    answer: `function solution(lo, hi, k) {
  // 0부터 limit까지에서 자릿수 합이 k의 배수인 수의 개수
  const count = (limit) => {
    if (limit < 0) return 0;
    // 상한을 자릿수 배열로 바꾼다. 예: 205 -> [2, 0, 5]
    const digits = String(limit).split("").map(Number);
    // free[r]: 이미 limit보다 작아진 수들 가운데, 지금까지의 자릿수 합을 k로 나눈 나머지가 r인 것의 수
    let free = new Array(k).fill(0);
    // tight: 지금까지 limit와 똑같이 고른 길의 자릿수 합 나머지(그런 길은 하나뿐이다)
    let tight = 0;
    for (const digit of digits) {
      const next = new Array(k).fill(0);
      // 이미 작아진 수는 이 자리에 0 ~ 9를 마음대로 쓸 수 있다.
      for (let r = 0; r < k; r++) {
        if (free[r] === 0) continue;
        for (let d = 0; d <= 9; d++) next[(r + d) % k] += free[r];
      }
      // 빠듯한 길에서 limit의 숫자보다 작은 숫자를 고르면 그때부터 자유로워진다.
      for (let d = 0; d < digit; d++) next[(tight + d) % k]++;
      // 빠듯한 길은 limit의 숫자를 그대로 고른다.
      tight = (tight + digit) % k;
      free = next;
    }
    // 자유로운 수 가운데 나머지가 0인 것 + (limit 자신이 조건에 맞으면 1)
    return free[0] + (tight === 0 ? 1 : 0);
  };
  // [lo, hi] = [0, hi]에서 [0, lo - 1]을 뺀 것
  return count(hi) - count(lo - 1);
}`,
    reference: `function solution(lo, hi, k) {
  const count = (limit) => {
    if (limit < 0) return 0;
    const digits = String(limit);
    const memo = new Map();
    const go = (at, rest, tight) => {
      if (at === digits.length) return rest === 0 ? 1 : 0;
      const key = at * 1000 + rest * 2 + (tight ? 1 : 0);
      if (memo.has(key)) return memo.get(key);
      const top = tight ? Number(digits[at]) : 9;
      let total = 0;
      for (let d = 0; d <= top; d++) total += go(at + 1, (rest + d) % k, tight && d === top);
      memo.set(key, total);
      return total;
    };
    return go(0, 0, true);
  };
  return count(hi) - count(lo - 1);
}`,
    approach:
      "아주 큰 범위에서 '자릿수에 대한 조건'을 만족하는 수를 세는 자릿수 동적 계획법입니다. 수를 하나씩 보지 않고 자리마다 고를 수 있는 숫자의 가짓수를 셉니다.",
    keyIdea:
      "상한보다 한 번 작아지면 뒤는 자유입니다. '빠듯한 길 하나'와 '자유로운 길들'을 따로 들고 갑니다.",
    time: "O(d × k × 10)",
    space: "O(k)",
    note: "d는 자릿수(16 이하)입니다. 자리마다 나머지 k가지에 숫자 10가지를 붙여 봅니다.",
    pitfalls: [
      "범위의 수를 하나씩 확인합니다.",
      "`count(lo)`를 빼서 `lo` 자신을 빠뜨립니다(`lo − 1`을 빼야 함).",
      "상한 자신을 세지 않습니다.",
    ],
  },
  {
    slug: "splice-cost",
    title: "실 조각 이어 붙이기",
    tags: ["동적 계획법", "구간 DP"],
    summary: "이웃한 조각끼리만 이어 하나로 만들 때 드는 가장 적은 품을 구합니다.",
    story:
      "한 줄로 놓인 실 조각을 모두 이어 한 가닥으로 만듭니다. 한 번에 **이웃한 두 조각**만 이을 수 있고, 잇는 데 드는 품은 **두 조각 길이의 합**입니다. 이은 조각은 그 자리에 놓인 새 조각이 됩니다.\n\n모두 이을 때까지 드는 품의 합의 최솟값을 돌려주세요.",
    inputs: ["`pieces`: 조각 길이 배열 (1개 이상 200개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "드는 품의 합의 최솟값",
    params: "pieces",
    fallback: "-1",
    examples: [c([[1, 2, 3]], 9), c([[5]], 0)],
    hidden: [
      c([[4, 4]], 8),
      c([[1, 1, 1, 1]], 8),
      c([[3, 1, 2]], 9),
      c([[1, 3, 1]], 9),
      c([[2, 2, 2, 2, 2]], 24),
      c([new Array(64).fill(1)], 384),
    ],
    reread:
      "이웃한 것만 이을 수 있으므로, 어느 순간의 조각은 언제나 원래 줄의 **이어진 구간**입니다. 그래서 '구간 [l, r]을 한 조각으로 만드는 최소 품'을 생각할 수 있습니다.",
    trace:
      "`[3, 1, 2]`. 1과 2를 먼저 이으면 품 3, 그다음 3과 3을 이어 품 6, 합 9입니다. 3과 1을 먼저 이으면 4 + 6 = 10입니다. 답은 9입니다.",
    plan: "구간 `[l, r]`을 한 조각으로 만드는 **마지막 이음**은 어떤 자리 `m`에서 왼쪽 `[l, m]`과 오른쪽 `[m + 1, r]`을 잇는 것입니다. 그 품은 구간 전체의 길이 합이고, 그 전에 양쪽을 저마다 한 조각으로 만들어야 합니다. `cost[l][r] = min(cost[l][m] + cost[m+1][r]) + 합(l..r)`. **짧은 구간부터** 채워야 필요한 값이 이미 구해져 있습니다. 구간 합은 누적 합으로 구합니다.",
    edges: [
      "조각이 하나면 이을 것이 없으므로 0입니다.",
      "가장 짧은 것부터 잇는 탐욕법은 '이웃만 이을 수 있다'는 조건 때문에 통하지 않습니다.",
    ],
    answer: `function solution(pieces) {
  const n = pieces.length;
  // 구간 합을 바로 구하기 위한 누적 합. prefix[i] = 앞에서 i개의 합
  const prefix = [0];
  for (const piece of pieces) prefix.push(prefix[prefix.length - 1] + piece);
  // cost[l][r]: l번부터 r번까지를 한 조각으로 만드는 가장 적은 품. 조각 하나(l === r)는 0이다.
  const cost = Array.from({ length: n }, () => new Array(n).fill(0));
  // 짧은 구간부터 채운다. length는 구간에 든 조각의 수다.
  for (let length = 2; length <= n; length++) {
    for (let l = 0; l + length - 1 < n; l++) {
      const r = l + length - 1;
      let best = Infinity;
      // 마지막 이음의 자리 m: 왼쪽은 [l, m], 오른쪽은 [m + 1, r]
      for (let m = l; m < r; m++) {
        const split = cost[l][m] + cost[m + 1][r];
        if (split < best) best = split;
      }
      // 마지막 이음의 품은 구간 전체의 길이 합이다.
      cost[l][r] = best + prefix[r + 1] - prefix[l];
    }
  }
  return cost[0][n - 1];
}`,
    reference: `function solution(pieces) {
  const prefix = [0];
  for (const piece of pieces) prefix.push(prefix[prefix.length - 1] + piece);
  const memo = new Map();
  const join = (l, r) => {
    if (l === r) return 0;
    const key = l * 1000 + r;
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (let m = l; m < r; m++) best = Math.min(best, join(l, m) + join(m + 1, r));
    best += prefix[r + 1] - prefix[l];
    memo.set(key, best);
    return best;
  };
  return join(0, pieces.length - 1);
}`,
    approach:
      "'구간을 어디서 둘로 나누는가'로 경우를 나누는 구간 동적 계획법입니다. 행렬 곱셈 순서 문제와 같은 틀입니다.",
    keyIdea:
      "`cost[l][r] = min over m (cost[l][m] + cost[m+1][r]) + 구간 합`. 짧은 구간부터 채웁니다.",
    time: "O(n^3)",
    space: "O(n^2)",
    note: "구간이 약 n²/2개이고, 구간마다 나누는 자리를 많아야 n번 시도합니다.",
    // 세 겹 반복문이라 느린 기기에서도 넉넉하도록 시간 제한을 3초로 둡니다.
    timeLimitMs: 3000,
    pitfalls: [
      "가장 짧은 두 조각부터 잇는 탐욕법을 씁니다(이웃이 아닐 수 있음).",
      "구간을 긴 것부터 채워 아직 구하지 않은 값을 씁니다.",
    ],
  },
  {
    slug: "weak-links",
    title: "끊기면 안 되는 줄",
    tags: ["그래프", "단절선"],
    summary: "하나만 끊어져도 이어진 덩어리가 나뉘는 줄이 몇 개인지 셉니다.",
    story:
      "베틀들이 동력 줄로 이어져 있습니다. 어떤 줄은 끊어져도 다른 길로 동력이 전해지지만, 어떤 줄은 **그 줄 하나만 끊어져도** 이어져 있던 베틀이 둘로 나뉩니다.\n\n그런 '끊기면 안 되는 줄'이 몇 개인지 돌려주세요. 같은 두 베틀 사이에 줄이 여러 개 있을 수 있습니다.",
    inputs: [
      "`n`: 베틀 수 (1 이상 100,000 이하)",
      "`links`: `[a, b]` 배열 (0개 이상 200,000개 이하, a ≠ b)",
    ],
    output: "단절선의 수",
    params: "n, links",
    fallback: "-1",
    examples: [
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
          ],
        ],
        2,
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
        0,
      ),
    ],
    hidden: [
      c([1, []], 0),
      c(
        [
          2,
          [
            [0, 1],
            [0, 1],
          ],
        ],
        0,
      ),
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 0],
            [2, 3],
          ],
        ],
        1,
      ),
      c(
        [
          5,
          [
            [0, 1],
            [2, 3],
            [3, 4],
            [4, 2],
          ],
        ],
        1,
      ),
      c(
        [
          6,
          [
            [0, 1],
            [1, 2],
            [2, 0],
            [3, 4],
            [4, 5],
            [5, 3],
            [2, 3],
          ],
        ],
        1,
      ),
      c([20_000, chainLinks], 19_999),
      c([20_000, ringLinks], 0),
    ],
    reread:
      "**고리에 속한 줄**은 끊어져도 고리의 반대쪽으로 돌아갈 수 있습니다. 어떤 고리에도 속하지 않는 줄이 답입니다.",
    trace:
      "`0–1, 1–2, 2–0, 2–3`. 0, 1, 2는 고리라 그 안의 줄은 끊어져도 괜찮습니다. `2–3`은 끊어지면 3번이 떨어져 나갑니다. 1개입니다.",
    plan: "깊이 우선 탐색으로 베틀마다 **방문 순서**를 매깁니다. 그리고 `low[v]`를 'v의 아래쪽(자손)에서 **탐색에 쓰지 않은 줄 하나**로 닿을 수 있는 가장 이른 방문 순서'로 둡니다. 부모 `p`에서 자식 `v`로 가는 줄에 대해 `low[v] > order[p]`이면, v 아래에서는 p나 그 위로 돌아갈 다른 길이 없다는 뜻이므로 그 줄이 단절선입니다. 같은 두 베틀 사이의 다른 줄을 구별하려고 **줄의 번호**로 '방금 온 줄'을 가려냅니다.",
    edges: [
      "같은 두 베틀 사이에 줄이 둘이면 둘 다 단절선이 아닙니다. 부모 번호가 아니라 줄 번호로 되돌아가기를 막습니다.",
      "덩어리가 여러 개일 수 있습니다.",
      "재귀는 긴 줄에서 호출 깊이 한도를 넘습니다.",
    ],
    answer: `function solution(n, links) {
  // graph[v]: [이웃, 줄 번호] 목록. 줄 번호로 같은 두 베틀 사이의 여러 줄을 구별한다.
  const graph = Array.from({ length: n }, () => []);
  links.forEach(([a, b], id) => {
    graph[a].push([b, id]);
    graph[b].push([a, id]);
  });
  // order[v]: 깊이 우선 탐색에서 v를 방문한 순서. -1은 아직 방문하지 않았다는 뜻이다.
  const order = new Array(n).fill(-1);
  // low[v]: v와 그 자손에서, 되돌아가는 줄 하나로 닿을 수 있는 가장 이른 방문 순서
  const low = new Array(n).fill(0);
  let clock = 0;
  let bridges = 0;
  for (let start = 0; start < n; start++) {
    if (order[start] !== -1) continue;
    order[start] = low[start] = clock++;
    // 스택의 칸: [베틀, 여기로 올 때 쓴 줄 번호, 다음에 볼 이웃의 자리]
    const stack = [[start, -1, 0]];
    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const v = frame[0];
      if (frame[2] < graph[v].length) {
        const [next, id] = graph[v][frame[2]++];
        // 방금 타고 온 줄로는 되돌아가지 않는다.
        if (id === frame[1]) continue;
        if (order[next] === -1) {
          // 처음 가 보는 베틀이다. 아래로 내려간다.
          order[next] = low[next] = clock++;
          stack.push([next, id, 0]);
        } else if (order[next] < low[v]) {
          // 이미 방문한 베틀로 가는 줄(되돌아가는 줄)이다. 더 이른 곳에 닿을 수 있다.
          low[v] = order[next];
        }
      } else {
        // v의 이웃을 다 봤다. 부모로 돌아가며 정보를 올려 준다.
        stack.pop();
        if (stack.length > 0) {
          const parent = stack[stack.length - 1][0];
          if (low[v] < low[parent]) low[parent] = low[v];
          // v 아래에서는 부모나 그 위로 돌아갈 다른 길이 없다. 부모-v 줄은 단절선이다.
          if (low[v] > order[parent]) bridges++;
        }
      }
    }
  }
  return bridges;
}`,
    reference: `function solution(n, links) {
  const graph = Array.from({ length: n }, () => []);
  links.forEach(([a, b], id) => {
    graph[a].push([b, id]);
    graph[b].push([a, id]);
  });
  const parent = new Int32Array(n).fill(-1);
  const depth = new Int32Array(n).fill(-1);
  const treeEdge = new Uint8Array(links.length);
  let treeEdges = 0;
  for (let root = 0; root < n; root++) {
    if (depth[root] !== -1) continue;
    depth[root] = 0;
    const queue = [root];
    for (let head = 0; head < queue.length; head++) {
      const v = queue[head];
      for (const [next, id] of graph[v]) {
        if (depth[next] !== -1) continue;
        depth[next] = depth[v] + 1;
        parent[next] = v;
        treeEdge[id] = 1;
        treeEdges++;
        queue.push(next);
      }
    }
  }
  const jump = Array.from({ length: n }, (_, v) => v);
  const find = (v) => {
    while (jump[v] !== v) {
      jump[v] = jump[jump[v]];
      v = jump[v];
    }
    return v;
  };
  let covered = 0;
  links.forEach(([a, b], id) => {
    if (treeEdge[id]) return;
    let x = find(a);
    let y = find(b);
    while (x !== y) {
      if (depth[x] < depth[y]) [x, y] = [y, x];
      jump[x] = parent[x];
      covered++;
      x = find(x);
    }
  });
  return treeEdges - covered;
}`,
    approach:
      "끊으면 그래프가 나뉘는 간선(단절선)을 깊이 우선 탐색 한 번으로 찾습니다. '자손에서 조상으로 되돌아가는 길이 있는가'를 `low` 값으로 추적합니다.",
    keyIdea: "`low[자식] > order[부모]`이면 그 줄 말고는 위로 돌아갈 길이 없습니다.",
    time: "O(V + E)",
    space: "O(V + E)",
    note: "베틀과 줄을 한 번씩 봅니다.",
    pitfalls: [
      "부모 번호로 되돌아가기를 막아 같은 두 베틀 사이의 두 줄을 단절선으로 셉니다.",
      "줄마다 끊어 보고 다시 탐색해 O(E × (V + E))가 됩니다.",
      "`>=`로 비교합니다(그것은 단절점의 조건입니다).",
    ],
  },
  {
    slug: "wall-breaks",
    title: "가장 적게 뚫고 지나가기",
    tags: ["그래프", "0-1 BFS", "격자"],
    summary: "격자에서 벽을 가장 적게 뚫고 도착하는 방법을 찾습니다.",
    story:
      "창고 바닥을 격자로 나누었습니다. `.`은 빈 칸, `#`은 천 더미가 쌓인 칸입니다. 빈 칸은 그냥 지나가고, 천 더미는 **치워야** 지나갈 수 있습니다.\n\n왼쪽 위 칸에서 오른쪽 아래 칸까지 가려면 천 더미를 **적어도 몇 개** 치워야 하는지 돌려주세요. 상하좌우로 움직이고, 시작 칸과 도착 칸은 빈 칸입니다.",
    inputs: ["`floor`: 문자열 배열 (행·열 1 이상 300 이하, 각 글자는 `.` 또는 `#`)"],
    output: "치워야 하는 천 더미의 최소 개수",
    params: "floor",
    fallback: "-1",
    examples: [c([[".#.", "...", "#.."]], 0), c([[".#", "#."]], 1)],
    hidden: [
      c([["."]], 0),
      c([[".##."]], 2),
      c([["..#", "##.", "..."]], 1),
      c([[".#.#.", "#####", ".#.#."]], 3),
      c([Array.from({ length: 100 }, () => ".".repeat(100))], 0),
      c([stripedFloor], 25),
    ],
    reread:
      "걸음 수가 아니라 **치운 더미의 수**가 비용입니다. 빈 칸으로 가는 것은 비용 0, 더미 칸으로 가는 것은 비용 1입니다.",
    trace:
      "`..#` / `##.` / `...`. (0,0)과 (0,1)은 비용 0으로 닿습니다. 그 둘레의 더미 (0,2), (1,0), (1,1)은 비용 1입니다. (0,2)에서 아래 (1,2)는 빈 칸이라 비용 1 그대로이고, (2,2)도 1입니다. 답은 1입니다.",
    plan: "비용이 0과 1뿐이므로 다익스트라의 힙이 필요 없습니다. **비용이 같은 칸들을 한 묶음씩** 처리합니다. 지금 묶음(비용 k)의 칸에서 빈 칸으로 가면 비용이 그대로이므로 **지금 묶음에 이어 붙이고**, 더미 칸으로 가면 **다음 묶음**(비용 k + 1)에 넣습니다. 지금 묶음이 다 떨어지면 다음 묶음으로 넘어갑니다.",
    edges: [
      "빈 칸은 지금 묶음에, 더미 칸은 다음 묶음에 넣습니다.",
      "칸을 묶음에 넣을 때 바로 방문 표시를 합니다.",
    ],
    answer: `function solution(floor) {
  const rows = floor.length;
  const cols = floor[0].length;
  const seen = Array.from({ length: rows }, () => new Array(cols).fill(false));
  const moves = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  // current: 지금 비용(broken)으로 닿을 수 있는 칸들
  let current = [[0, 0]];
  seen[0][0] = true;
  // broken: 지금까지 치운 더미의 수
  for (let broken = 0; current.length > 0; broken++) {
    // next: 더미를 하나 더 치워야 닿는 칸들
    const next = [];
    // current는 도는 동안에도 뒤에 칸이 붙는다. head로 꺼낼 자리만 옮긴다.
    for (let head = 0; head < current.length; head++) {
      const [r, c] = current[head];
      if (r === rows - 1 && c === cols - 1) return broken;
      for (const [dr, dc] of moves) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || seen[nr][nc]) continue;
        seen[nr][nc] = true;
        // 더미 칸은 비용이 1 늘어나므로 다음 묶음에, 빈 칸은 비용이 같으므로 지금 묶음에 넣는다.
        if (floor[nr][nc] === "#") next.push([nr, nc]);
        else current.push([nr, nc]);
      }
    }
    current = next;
  }
  return -1;
}`,
    reference: `function solution(floor) {
  const rows = floor.length;
  const cols = floor[0].length;
  const cost = Array.from({ length: rows }, () => new Array(cols).fill(Infinity));
  cost[0][0] = 0;
  const queue = [[0, 0]];
  for (let head = 0; head < queue.length; head++) {
    const [r, c] = queue[head];
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const candidate = cost[r][c] + (floor[nr][nc] === "#" ? 1 : 0);
      if (candidate < cost[nr][nc]) {
        cost[nr][nc] = candidate;
        queue.push([nr, nc]);
      }
    }
  }
  return cost[rows - 1][cols - 1];
}`,
    approach:
      "간선의 비용이 0 아니면 1인 최단 거리 문제입니다. 비용 0인 이동은 '같은 층'에, 비용 1인 이동은 '다음 층'에 넣는 변형 BFS(0-1 BFS)로 선형 시간에 풉니다.",
    keyIdea:
      "비용 0으로 닿는 칸은 지금 묶음에 이어 붙이고, 비용 1로 닿는 칸은 다음 묶음으로 미룹니다.",
    time: "O(R × C)",
    space: "O(R × C)",
    note: "칸마다 한 번만 묶음에 들어갑니다.",
    pitfalls: [
      "보통의 BFS로 걸음 수를 구합니다.",
      "빈 칸과 더미 칸을 같은 큐에 순서대로 넣어 비용 순서가 깨집니다.",
    ],
  },
  {
    slug: "color-ranges",
    title: "구간 안의 서로 다른 색",
    tags: ["펜윅 트리", "오프라인 질의"],
    summary: "여러 구간에 대해 그 안에 든 서로 다른 색의 수를 구합니다.",
    story:
      "색실이 한 줄로 걸려 있고, 색은 번호로 적혀 있습니다. 손님이 '몇 번부터 몇 번 사이에 **색이 몇 가지** 있느냐'고 여러 번 묻습니다.\n\n질문 `[l, r]`마다 그 구간(양 끝 포함)에 든 서로 다른 색의 수를 구해, 그 답을 **모두 더한 값**을 돌려주세요.",
    inputs: [
      "`colors`: 색 번호 배열 (1개 이상 100,000개 이하, 각 값은 0 이상 1,000,000,000 이하)",
      "`queries`: `[l, r]` 배열 (0개 이상 100,000개 이하)",
    ],
    output: "질문마다의 서로 다른 색의 수를 모두 더한 값",
    params: "colors, queries",
    fallback: "-1",
    examples: [
      c(
        [
          [1, 2, 1, 3],
          [
            [0, 3],
            [1, 2],
          ],
        ],
        5,
      ),
      c([[5], [[0, 0]]], 1),
    ],
    hidden: [
      c(
        [
          [1, 1, 1],
          [
            [0, 2],
            [1, 1],
            [0, 1],
          ],
        ],
        3,
      ),
      c(
        [
          [1, 2, 3, 4],
          [
            [0, 3],
            [0, 0],
            [2, 3],
          ],
        ],
        7,
      ),
      c(
        [
          [2, 1, 2, 1, 2],
          [
            [0, 4],
            [1, 3],
            [2, 2],
            [3, 4],
          ],
        ],
        7,
      ),
      c([[7, 8], []], 0),
      c([cycleColors, windowQueries], 200_000),
    ],
    reread:
      "질문마다 Set으로 세면 질문 수 × 구간 길이만큼 걸립니다. 질문을 **받은 순서대로 답할 필요가 없다**는 점(합만 구하면 됨)을 살립니다.",
    trace:
      "`[1, 2, 1, 3]`. 구간 [0, 3]에는 1, 2, 3 세 가지, 구간 [1, 2]에는 2, 1 두 가지가 있습니다. 합은 5입니다.",
    plan: "질문을 **오른쪽 끝이 작은 순서**로 정렬하고, 실을 왼쪽부터 하나씩 훑습니다. 색마다 **가장 최근에 나온 자리에만** 표시 1을 둡니다. 같은 색이 또 나오면 전 자리의 표시를 지우고 새 자리에 둡니다. 그러면 오른쪽 끝이 r인 질문에서 '구간 [l, r] 안의 표시 수'가 곧 서로 다른 색의 수입니다(구간 안에 있는 색은 그 색의 가장 최근 자리가 반드시 l 이상이므로). 표시를 고치고 구간의 합을 구하는 일은 **펜윅 트리**로 O(log n)에 합니다.",
    edges: [
      "같은 색이 다시 나오면 전 자리의 표시를 반드시 지웁니다.",
      "질문을 정렬할 때 원래 배열을 고치지 않습니다.",
    ],
    answer: `function solution(colors, queries) {
  const n = colors.length;
  // 펜윅 트리(BIT): 자리마다의 표시(0 또는 1)를 고치고, 앞에서부터의 합을 빠르게 구한다.
  // 내부 자리는 1부터 쓴다. i & -i는 i의 가장 낮은 켜진 비트다.
  const tree = new Array(n + 1).fill(0);
  const add = (index, value) => {
    for (let i = index + 1; i <= n; i += i & -i) tree[i] += value;
  };
  // 0번부터 index번까지의 합. index가 -1이면 반복문이 돌지 않아 0이다.
  const prefix = (index) => {
    let sum = 0;
    for (let i = index + 1; i > 0; i -= i & -i) sum += tree[i];
    return sum;
  };

  // 오른쪽 끝이 작은 질문부터 답한다.
  const sorted = [...queries].sort((a, b) => a[1] - b[1]);
  // 색 → 가장 최근에 나온 자리
  const lastSeen = new Map();
  let total = 0;
  // 다음에 훑을 실의 자리
  let at = 0;
  for (const [l, r] of sorted) {
    // r번 실까지 훑으며 표시를 "가장 최근 자리"로 옮긴다.
    while (at <= r) {
      const color = colors[at];
      // 전에 나온 자리의 표시를 지운다.
      if (lastSeen.has(color)) add(lastSeen.get(color), -1);
      add(at, 1);
      lastSeen.set(color, at);
      at++;
    }
    // [l, r] 안의 표시 수 = (0 ~ r의 합) - (0 ~ l-1의 합)
    total += prefix(r) - prefix(l - 1);
  }
  return total;
}`,
    reference: `function solution(colors, queries) {
  let total = 0;
  for (const [l, r] of queries) {
    const seen = new Set();
    for (let i = l; i <= r; i++) seen.add(colors[i]);
    total += seen.size;
  }
  return total;
}`,
    approach:
      "질문을 미리 다 받아 두고 풀기 좋은 순서로 바꿔 답하는 오프라인 기법입니다. '색마다 가장 최근 자리만 센다'는 생각과 펜윅 트리를 함께 씁니다.",
    keyIdea:
      "오른쪽 끝을 고정하면, 색마다 가장 최근 자리 하나만 세어도 구간 안의 색 수가 정확합니다.",
    time: "O((n + q) log n)",
    space: "O(n + q)",
    note: "실마다 표시를 많아야 두 번 고치고, 질문마다 합을 두 번 구합니다.",
    pitfalls: [
      "질문마다 구간을 훑어 큰 입력에서 시간 초과가 납니다.",
      "색마다 처음 나온 자리에 표시해, 왼쪽 끝이 그 뒤인 질문에서 색을 놓칩니다.",
    ],
  },
  {
    slug: "motif-growth",
    title: "번지는 무늬",
    tags: ["수학", "행렬 거듭제곱"],
    summary: "점화식을 따르는 수열의 아주 먼 항을 행렬 거듭제곱으로 구합니다.",
    story:
      "살아 있는 염료로 그린 무늬 조각은 스스로 번집니다. 첫날 조각이 하나 있습니다. 조각은 사라지지 않고, **생긴 지 사흘이 지난 조각**은 그날부터 날마다 새 조각을 하나씩 만듭니다.\n\n곧 `n`일째의 조각 수는 `조각(n) = 조각(n − 1) + 조각(n − 3)`이고, 1·2·3일째는 모두 1입니다.\n\n`day`일째의 조각 수를 1,000,003으로 나눈 나머지를 돌려주세요.",
    inputs: ["`day`: 날짜 (1 이상 1,000,000,000,000,000 이하)"],
    output: "조각 수를 1,000,003으로 나눈 나머지",
    extra:
      "| 날 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |\n| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |\n| 조각 수 | 1 | 1 | 1 | 2 | 3 | 4 | 6 | 9 |",
    params: "day",
    fallback: "-1",
    examples: [c([4], 2), c([8], 9)],
    hidden: [
      c([1], 1),
      c([3], 1),
      c([10], 19),
      c([12], 41),
      c([50], 316136),
      c([1000], 21655),
      c([999_999_999_999], 716726),
      c([1_000_000_000_000_000], 838027),
    ],
    reread:
      "날짜가 10¹⁵까지입니다. 하루씩 계산하면 끝나지 않습니다. 점화식을 **한 번에 여러 날** 건너뛰는 방법이 필요합니다.",
    trace:
      "4일째는 3일째(1) + 1일째(1) = 2, 5일째는 2 + 1 = 3, 6일째는 3 + 1 = 4, 7일째는 4 + 2 = 6, 8일째는 6 + 3 = 9입니다.",
    plan: "연속한 세 날의 값을 묶어 `[조각(n), 조각(n−1), 조각(n−2)]`로 두면, 하루 뒤의 묶음은 **고정된 3×3 행렬 하나를 곱한 것**입니다. 그러면 k일 뒤는 그 행렬을 k번 곱한 것이고, 행렬의 k제곱은 **제곱을 되풀이**해 log k번의 곱셈으로 구할 수 있습니다(`A¹⁰ = A⁸ × A²`). 곱할 때마다 나머지를 구합니다. 나누는 수가 약 10⁶이라 두 수의 곱이 10¹² 안쪽이어서 JavaScript의 숫자로 정확히 계산됩니다.",
    edges: [
      "1·2·3일째는 행렬을 쓰지 않고 바로 1입니다.",
      "거듭제곱 횟수는 `day − 3`입니다.",
      "지수를 반으로 줄일 때 `>>`는 32비트까지만 맞으므로 `Math.floor(/ 2)`를 씁니다.",
    ],
    answer: `function solution(day) {
  const MOD = 1_000_003;
  // 처음 사흘은 조각이 하나뿐이다.
  if (day <= 3) return 1;
  // 3×3 행렬 두 개를 곱한다. 칸마다 나머지를 구해 숫자가 커지지 않게 한다.
  const multiply = (a, b) => {
    const product = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 3; k++) {
          // 두 값 모두 MOD 미만이라 곱은 10^12 안쪽이다. 2^53보다 작아 정확하다.
          product[i][j] = (product[i][j] + a[i][k] * b[k][j]) % MOD;
        }
      }
    }
    return product;
  };
  // 하루를 넘기는 행렬:
  // [조각(n), 조각(n-1), 조각(n-2)] = step × [조각(n-1), 조각(n-2), 조각(n-3)]
  // 첫 줄 [1, 0, 1]이 "조각(n) = 조각(n-1) + 조각(n-3)"이고, 나머지 두 줄은 값을 한 칸씩 민다.
  let step = [[1, 0, 1], [1, 0, 0], [0, 1, 0]];
  // 곱셈의 1에 해당하는 단위 행렬에서 시작한다.
  let result = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  // 3일째에서 day일째까지 넘겨야 하는 날 수
  let power = day - 3;
  // 제곱을 되풀이하는 거듭제곱: 지수를 이진수로 보고, 켜진 자리의 제곱만 곱한다.
  while (power > 0) {
    if (power % 2 === 1) result = multiply(result, step);
    step = multiply(step, step);
    // 지수가 2^32를 넘을 수 있으므로 비트 연산 대신 나눗셈으로 반을 구한다.
    power = Math.floor(power / 2);
  }
  // 시작 묶음이 [1, 1, 1]이므로, 첫 줄의 세 값을 더하면 조각(day)이다.
  return (result[0][0] + result[0][1] + result[0][2]) % MOD;
}`,
    reference: `function solution(day) {
  const MOD = 1000003;
  const multiply = (p, q) => {
    const t = [0, 0, 0, 0, 0];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) t[i + j] = (t[i + j] + p[i] * q[j]) % MOD;
    return [(t[0] + t[3] + t[4]) % MOD, (t[1] + t[4]) % MOD, (t[2] + t[3] + t[4]) % MOD];
  };
  let result = [1, 0, 0];
  let base = [0, 1, 0];
  let power = day - 1;
  while (power > 0) {
    if (power % 2 === 1) result = multiply(result, base);
    base = multiply(base, base);
    power = Math.floor(power / 2);
  }
  return (result[0] + result[1] + result[2]) % MOD;
}`,
    approach:
      "앞의 몇 항으로 다음 항이 정해지는 수열(선형 점화식)은 행렬 곱으로 한 걸음을 나타낼 수 있습니다. 행렬의 거듭제곱을 빠르게 구하면 아주 먼 항도 바로 구합니다.",
    keyIdea:
      "한 걸음 = 행렬 한 번 곱하기. k걸음 = 행렬의 k제곱. 제곱을 되풀이하면 log k번이면 됩니다.",
    time: "O(log n)",
    space: "O(1)",
    note: "3×3 행렬 곱(27번의 곱셈)을 약 2 × log₂(n)번 합니다. n이 10¹⁵이어도 100번 안쪽입니다.",
    pitfalls: [
      "하루씩 계산해 끝나지 않습니다.",
      "곱한 뒤 나머지를 구하지 않아 숫자가 2⁵³을 넘습니다.",
      "`power >>= 1`로 써서 큰 지수에서 값이 깨집니다.",
    ],
  },
  {
    slug: "rest-stops",
    title: "쉬어 가며 실 나르기",
    tags: ["동적 계획법", "덱"],
    summary: "정해진 칸 수 안에서만 건너뛸 수 있을 때 들르는 곳의 비용 합을 가장 작게 합니다.",
    story:
      "실 꾸러미를 지고 길을 따라 쉼터를 지나갑니다. 쉼터마다 들를 때 내는 삯이 있습니다. **첫 쉼터와 마지막 쉼터는 반드시** 들러야 하고, 한 번 쉰 뒤에는 **`k`칸 이내**의 쉼터에서 다시 쉬어야 합니다.\n\n내는 삯의 합의 최솟값을 돌려주세요.",
    inputs: [
      "`costs`: 쉼터마다의 삯 배열 (1개 이상 200,000개 이하, 각 값은 1 이상 10,000 이하)",
      "`k`: 한 번에 갈 수 있는 칸 수 (1 이상 배열 길이 이하)",
    ],
    output: "삯의 합의 최솟값",
    params: "costs, k",
    fallback: "-1",
    examples: [c([[1, 5, 5, 1], 2], 7), c([[3, 4], 1], 7)],
    hidden: [
      c([[9], 3], 9),
      c([[1, 100, 100, 1], 3], 2),
      c([[1, 2, 3, 4, 5], 1], 15),
      c([[5, 1, 1, 5, 1, 1, 5], 3], 12),
      c([[2, 9, 9, 9, 2], 2], 13),
      c([flatStops, 100], 201),
    ],
    reread:
      "`i`번 쉼터에서 쉬었다면, 그 바로 전에 쉰 곳은 `i − k`번부터 `i − 1`번 가운데 하나입니다.",
    trace:
      "`[1, 5, 5, 1]`, k = 2. 0번에서 3번까지는 3칸이라 한 번에 갈 수 없습니다. 가운데 1번이나 2번에서 한 번 쉬어야 합니다. 1 + 5 + 1 = 7입니다.",
    plan: "`best[i]`를 'i번에서 쉴 때까지의 최소 삯'으로 두면 `best[i] = costs[i] + min(best[i − k] … best[i − 1])`입니다. 이 **창 안의 최솟값**을 매번 훑으면 O(n × k)입니다. '창 안에서 가장 긴 실' 문제처럼 덱에 **값이 커지는 순서로** 후보만 남기면 맨 앞이 늘 최솟값이어서 O(n)이 됩니다.",
    edges: [
      "첫 쉼터의 삯을 빼먹지 않습니다(`best[0] = costs[0]`).",
      "창 밖으로 나간 후보(`i − k`보다 앞)를 맨 앞에서 뺍니다.",
    ],
    answer: `function solution(costs, k) {
  const n = costs.length;
  // best[i]: i번 쉼터에서 쉴 때까지 낸 삯의 최솟값
  const best = new Array(n).fill(0);
  best[0] = costs[0];
  // 덱: "바로 전에 쉴 곳" 후보의 자리 번호. best 값이 작은 것부터 놓인다.
  const deque = [0];
  let head = 0;
  for (let i = 1; i < n; i++) {
    // 맨 앞 후보가 k칸보다 멀어졌으면 뺀다.
    while (deque[head] < i - k) head++;
    // 맨 앞이 창 안에서 best가 가장 작은 곳이다. 거기서 건너온다.
    best[i] = best[deque[head]] + costs[i];
    // 뒤에서부터, i보다 삯이 같거나 더 든 후보를 뺀다. i가 더 싸고 더 오래 창에 남는다.
    while (deque.length > head && best[deque[deque.length - 1]] >= best[i]) deque.pop();
    deque.push(i);
  }
  return best[n - 1];
}`,
    reference: `function solution(costs, k) {
  const best = new Array(costs.length).fill(Infinity);
  best[0] = costs[0];
  for (let i = 1; i < costs.length; i++) {
    for (let j = Math.max(0, i - k); j < i; j++) {
      if (best[j] + costs[i] < best[i]) best[i] = best[j] + costs[i];
    }
  }
  return best[costs.length - 1];
}`,
    approach:
      "동적 계획법의 점화식이 '앞의 k개 가운데 최솟값'을 쓰는 모양이면, 단조 덱으로 그 최솟값을 O(1)에 얻어 전체를 선형으로 줄입니다.",
    keyIdea:
      "덱 맨 앞이 창의 최솟값입니다. 새 값보다 나쁜 후보는 뒤에서 빼고, 창을 벗어난 후보는 앞에서 뺍니다.",
    time: "O(n)",
    space: "O(n)",
    note: "자리마다 덱에 한 번 들어가고 많아야 한 번 나옵니다.",
    pitfalls: [
      "창 안의 최솟값을 매번 훑어 O(n × k)가 됩니다.",
      "가장 싼 쉼터만 고르는 탐욕법을 씁니다.",
    ],
  },
  {
    slug: "cut-order",
    title: "줄을 끊는 순서",
    tags: ["유니온 파인드", "오프라인 질의"],
    summary: "줄을 하나씩 끊을 때마다 덩어리가 몇 개인지를 거꾸로 이어 가며 구합니다.",
    story:
      "베틀들이 줄로 이어져 있고, 낡은 줄을 **정해진 순서대로 하나씩 끊어** 냅니다.\n\n줄을 하나 끊을 때마다 그 직후에 베틀이 **몇 덩어리**로 나뉘어 있는지를 순서대로 담은 배열을 돌려주세요.",
    inputs: [
      "`n`: 베틀 수 (1 이상 100,000 이하)",
      "`links`: `[a, b]` 배열 (0개 이상 200,000개 이하)",
      "`cuts`: 끊을 줄의 번호(links의 자리)를 끊는 순서대로 담은 배열 (0개 이상 50개 이하, 서로 다름)",
    ],
    output: "줄을 끊을 때마다의 덩어리 수 배열",
    params: "n, links, cuts",
    fallback: "[-1]",
    examples: [
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
          ],
          [0, 1],
        ],
        [2, 3],
      ),
      c([2, [[0, 1]], []], []),
    ],
    hidden: [
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
          ],
          [0, 2, 1],
        ],
        [1, 2, 3],
      ),
      c(
        [
          3,
          [
            [0, 1],
            [0, 1],
            [1, 2],
          ],
          [0, 1, 2],
        ],
        [1, 2, 3],
      ),
      c(
        [
          5,
          [
            [0, 1],
            [2, 3],
          ],
          [1],
        ],
        [4],
      ),
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
            [0, 2],
          ],
          [2, 0],
        ],
        [1, 2],
      ),
      c([2_000, shortChain, tailCuts], tailCounts),
    ],
    reread:
      "유니온 파인드는 **합치는** 일만 잘합니다. 끊는 일은 할 수 없습니다. 하지만 시간을 **거꾸로** 돌리면 '끊기'는 '잇기'가 됩니다.",
    trace:
      "베틀 3대, 줄 `[0,1], [1,2]`를 0번, 1번 순서로 끊습니다. 다 끊은 뒤에는 3덩어리입니다. 거꾸로 1번 줄을 이으면 2덩어리, 0번 줄을 이으면 1덩어리입니다. 그래서 '0번을 끊은 직후'는 2, '1번을 끊은 직후'는 3입니다.",
    plan: "먼저 **끊기지 않을 줄만** 모두 이어 마지막 상태를 만듭니다. 그 상태의 덩어리 수가 마지막 답입니다. 그다음 끊는 순서를 뒤에서부터 보면서, 답을 적고 그 줄을 다시 잇습니다. `i`번째로 끊은 직후의 상태는, 거꾸로 볼 때 `i`번째 줄을 잇기 **직전**의 상태입니다.",
    edges: [
      "답을 적은 **다음에** 줄을 잇습니다. 순서가 바뀌면 한 칸 밀립니다.",
      "끊을 줄은 처음에 잇지 않습니다.",
    ],
    answer: `function solution(n, links, cuts) {
  // 끊길 줄을 표시해 둔다.
  const willCut = new Array(links.length).fill(false);
  for (const id of cuts) willCut[id] = true;

  // 유니온 파인드
  const parent = Array.from({ length: n }, (_, v) => v);
  const find = (v) => {
    while (parent[v] !== v) {
      parent[v] = parent[parent[v]];
      v = parent[v];
    }
    return v;
  };
  // 지금의 덩어리 수. 처음에는 베틀마다 따로다.
  let groups = n;
  const join = (a, b) => {
    const rootA = find(a);
    const rootB = find(b);
    if (rootA === rootB) return;
    parent[rootA] = rootB;
    groups--;
  };

  // 끊기지 않을 줄만 이어, 모든 줄을 끊은 뒤의 마지막 상태를 만든다.
  links.forEach(([a, b], id) => {
    if (!willCut[id]) join(a, b);
  });

  const answer = new Array(cuts.length);
  // 시간을 거꾸로 돌린다. 마지막에 끊은 줄부터 다시 잇는다.
  for (let i = cuts.length - 1; i >= 0; i--) {
    // 지금 상태가 "i번째 줄을 끊은 직후"다. 먼저 답을 적는다.
    answer[i] = groups;
    // 그 줄을 다시 이으면 "끊기 직전"으로 돌아간다.
    const [a, b] = links[cuts[i]];
    join(a, b);
  }
  return answer;
}`,
    reference: `function solution(n, links, cuts) {
  const alive = new Array(links.length).fill(true);
  return cuts.map((id) => {
    alive[id] = false;
    const graph = Array.from({ length: n }, () => []);
    links.forEach(([a, b], i) => {
      if (alive[i]) {
        graph[a].push(b);
        graph[b].push(a);
      }
    });
    const seen = new Uint8Array(n);
    let groups = 0;
    for (let start = 0; start < n; start++) {
      if (seen[start]) continue;
      groups++;
      seen[start] = 1;
      const stack = [start];
      while (stack.length) {
        for (const next of graph[stack.pop()]) {
          if (!seen[next]) {
            seen[next] = 1;
            stack.push(next);
          }
        }
      }
    }
    return groups;
  });
}`,
    approach:
      "지우는 일이 어려운 자료 구조에서는, 질문을 미리 다 받아 시간을 거꾸로 돌려 '지우기'를 '넣기'로 바꿉니다.",
    keyIdea: "마지막 상태에서 시작해 끊은 줄을 거꾸로 이어 갑니다. 답을 적고 나서 잇습니다.",
    time: "O((n + m) α(n))",
    space: "O(n + m)",
    note: "줄마다 한 번씩만 잇습니다.",
    pitfalls: ["끊을 때마다 전체를 다시 탐색합니다.", "잇고 나서 답을 적어 한 칸 밀립니다."],
  },
  {
    slug: "full-carts",
    title: "수레를 채우는 모든 방법",
    tags: ["분할 정복", "반씩 나누기", "투 포인터"],
    summary: "무게 한도를 넘지 않게 꾸러미를 고르는 방법이 몇 가지인지 셉니다.",
    story:
      "실 꾸러미가 여러 개 있고, 수레는 무게 `capacity`까지 실을 수 있습니다. 꾸러미마다 싣거나 싣지 않거나 둘 중 하나입니다.\n\n수레가 버틸 수 있도록 꾸러미를 고르는 방법이 **몇 가지**인지 돌려주세요. 아무것도 싣지 않는 것도 한 가지 방법입니다.",
    inputs: [
      "`weights`: 꾸러미 무게 배열 (0개 이상 34개 이하, 각 값은 1 이상 1,000,000,000 이하)",
      "`capacity`: 수레의 한도 (0 이상 40,000,000,000 이하)",
    ],
    output: "무게 합이 `capacity` 이하인 부분집합의 수",
    params: "weights, capacity",
    fallback: "-1",
    examples: [c([[1, 2, 3], 3], 5), c([[5], 4], 1)],
    hidden: [
      c([[], 10], 1),
      c([[2, 2], 2], 3),
      c([[1, 1, 1], 3], 8),
      c([[10, 20, 30], 25], 3),
      c([[4, 5, 6, 7], 11], 9),
      c([new Array(34).fill(1), 17], 9_756_737_702),
    ],
    reread:
      "꾸러미가 34개면 고르는 방법은 2³⁴ ≈ 170억 가지라 다 볼 수 없습니다. 무게가 10억까지라 '무게별 표'를 만드는 동적 계획법도 쓸 수 없습니다.",
    trace: "`[1, 2, 3]`, 한도 3. 가능한 것은 `{}`, `{1}`, `{2}`, `{3}`, `{1, 2}`로 5가지입니다.",
    plan: "꾸러미를 **반으로 나눕니다**. 17개씩이면 한쪽의 모든 부분집합 합은 2¹⁷ ≈ 13만 가지라 다 만들 수 있습니다. 왼쪽의 합 하나 `s`에 대해, 오른쪽의 합 가운데 `capacity − s` 이하인 것의 수를 세면 됩니다. 두 목록을 정렬해 두면, 왼쪽 합이 커질수록 오른쪽에서 쓸 수 있는 범위가 줄어들기만 하므로 **투 포인터**로 한 번에 셉니다. 이 방법을 '가운데에서 만나기'라고 합니다.",
    edges: ["아무것도 고르지 않는 경우(합 0)를 포함합니다.", "오른쪽 포인터는 뒤로만 움직입니다."],
    answer: `function solution(weights, capacity) {
  // items의 모든 부분집합의 무게 합을 만든다. 하나를 더할 때마다 목록이 두 배가 된다.
  const allSums = (items) => {
    const sums = [0]; // 아무것도 고르지 않은 경우
    for (const weight of items) {
      // 지금까지의 합마다 "이 꾸러미도 고른" 합을 덧붙인다.
      const size = sums.length;
      for (let i = 0; i < size; i++) sums.push(sums[i] + weight);
    }
    return sums;
  };
  // 반으로 나눠 저마다 모든 합을 만들고 오름차순으로 정렬한다.
  const half = weights.length >> 1;
  const left = allSums(weights.slice(0, half)).sort((a, b) => a - b);
  const right = allSums(weights.slice(half)).sort((a, b) => a - b);

  let ways = 0;
  // right에서 쓸 수 있는 마지막 자리. 왼쪽 합이 커질수록 줄어들기만 한다.
  let last = right.length - 1;
  for (const sum of left) {
    // 한도를 넘는 오른쪽 합은 뺀다.
    while (last >= 0 && sum + right[last] > capacity) last--;
    // 0번부터 last번까지가 모두 함께 쓸 수 있는 합이다.
    ways += last + 1;
  }
  return ways;
}`,
    reference: `function solution(weights, capacity) {
  const sums = (items) => {
    let list = [0];
    for (const weight of items) list = list.concat(list.map((sum) => sum + weight));
    return list;
  };
  const middle = Math.ceil(weights.length / 2);
  const left = sums(weights.slice(0, middle));
  const right = sums(weights.slice(middle)).sort((a, b) => a - b);
  let ways = 0;
  for (const sum of left) {
    let low = 0;
    let high = right.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (right[mid] <= capacity - sum) low = mid + 1;
      else high = mid;
    }
    ways += low;
  }
  return ways;
}`,
    approach:
      "2ⁿ가지를 다 볼 수 없을 때, 반으로 나눠 2^(n/2)가지씩 만든 뒤 두 목록을 짝짓는 '가운데에서 만나기'입니다.",
    keyIdea:
      "양쪽의 합을 정렬해 두면, 왼쪽 합마다 '함께 쓸 수 있는 오른쪽 합의 수'를 투 포인터로 셉니다.",
    time: "O(2^(n/2) × n)",
    space: "O(2^(n/2))",
    note: "한쪽의 합이 2^(n/2)가지이고, 정렬에 그 로그(= n/2)가 곱해집니다.",
    pitfalls: [
      "모든 부분집합을 만들어 시간 초과가 납니다.",
      "무게별 표를 만드는 동적 계획법을 시도합니다(무게가 너무 큼).",
    ],
  },
  {
    slug: "overlap-area",
    title: "겹쳐 널린 천의 넓이",
    tags: ["기하", "스위핑", "좌표 압축"],
    summary: "여러 직사각형이 덮은 넓이를 겹친 부분을 한 번만 세어 구합니다.",
    story:
      "마당에 직사각형 천을 여러 장 널었습니다. 천끼리 겹치기도 합니다. 천마다 왼쪽 아래 모서리 `(x1, y1)`과 오른쪽 위 모서리 `(x2, y2)`가 주어집니다.\n\n천으로 **덮인 마당의 넓이**를 돌려주세요. 겹친 곳은 한 번만 셉니다.",
    inputs: [
      "`cloths`: `[x1, y1, x2, y2]` 배열 (0개 이상 200개 이하, 0 ≤ x1 < x2 ≤ 1,000,000, 0 ≤ y1 < y2 ≤ 1,000,000)",
    ],
    output: "덮인 넓이",
    params: "cloths",
    fallback: "-1",
    examples: [
      c(
        [
          [
            [0, 0, 2, 2],
            [1, 1, 3, 3],
          ],
        ],
        7,
      ),
      c([[[0, 0, 1, 1]]], 1),
    ],
    hidden: [
      c([[]], 0),
      c(
        [
          [
            [0, 0, 2, 2],
            [0, 0, 2, 2],
          ],
        ],
        4,
      ),
      c(
        [
          [
            [0, 0, 1, 1],
            [2, 2, 3, 3],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [0, 0, 4, 4],
            [1, 1, 2, 2],
          ],
        ],
        16,
      ),
      c(
        [
          [
            [0, 0, 3, 1],
            [1, 0, 2, 3],
            [0, 2, 3, 3],
          ],
        ],
        7,
      ),
      c([[[0, 0, 1_000_000, 1_000_000]]], 1_000_000_000_000),
      c([slidCloths], 201),
    ],
    reread:
      "넓이를 모두 더하고 겹친 부분을 빼는 방법은 세 장 이상이 겹치면 복잡해집니다. 좌표가 100만까지라 칸을 하나씩 칠할 수도 없습니다.",
    trace:
      "`[0,0,2,2]`와 `[1,1,3,3]`. 넓이는 저마다 4이고 겹친 부분은 1 × 1 = 1입니다. 덮인 넓이는 4 + 4 − 1 = 7입니다.",
    plan: "천의 **왼쪽·오른쪽 변의 x좌표**를 모두 모아 정렬하면, 이웃한 두 x좌표 사이의 띠 안에서는 '어떤 천이 덮고 있는지'가 바뀌지 않습니다. 띠마다 그 띠를 가로지르는 천들의 **y 구간을 합쳐** 덮인 높이를 구하고, 띠의 폭을 곱해 더합니다. y 구간을 합치는 일은 '주문 기간 합치기'와 같습니다.",
    edges: [
      "같은 x좌표는 하나로 합칩니다.",
      "띠를 '완전히' 가로지르는 천만 봅니다(`x1 ≤ 띠의 왼쪽`, `띠의 오른쪽 ≤ x2`).",
    ],
    answer: `function solution(cloths) {
  // 모든 천의 왼쪽·오른쪽 x좌표를 모아 겹침을 없애고 정렬한다.
  // flatMap은 천마다 [x1, x2]를 만들어 한 배열로 펼친다.
  const xs = [...new Set(cloths.flatMap((cloth) => [cloth[0], cloth[2]]))].sort((a, b) => a - b);
  let area = 0;
  // 이웃한 두 x좌표 사이의 세로 띠를 하나씩 본다.
  for (let i = 0; i + 1 < xs.length; i++) {
    const left = xs[i];
    const right = xs[i + 1];
    // 이 띠를 가로지르는 천들의 y 구간을 아래쪽이 낮은 순서로 모은다.
    const spans = cloths
      .filter((cloth) => cloth[0] <= left && right <= cloth[2])
      .map((cloth) => [cloth[1], cloth[3]])
      .sort((a, b) => a[0] - b[0]);
    // 겹치는 y 구간을 합쳐 덮인 높이를 구한다.
    let covered = 0;
    // 지금까지 덮은 곳의 위쪽 끝
    let top = -Infinity;
    for (const [low, high] of spans) {
      if (low > top) {
        // 앞 구간과 떨어져 있다. 통째로 더한다.
        covered += high - low;
        top = high;
      } else if (high > top) {
        // 겹친다. 새로 덮이는 부분만 더한다.
        covered += high - top;
        top = high;
      }
    }
    // 띠의 넓이 = 덮인 높이 × 띠의 폭
    area += covered * (right - left);
  }
  return area;
}`,
    reference: `function solution(cloths) {
  const xs = [...new Set(cloths.flatMap((cloth) => [cloth[0], cloth[2]]))].sort((a, b) => a - b);
  const ys = [...new Set(cloths.flatMap((cloth) => [cloth[1], cloth[3]]))].sort((a, b) => a - b);
  const xAt = new Map(xs.map((x, i) => [x, i]));
  const yAt = new Map(ys.map((y, i) => [y, i]));
  const filled = Array.from({ length: xs.length }, () => new Uint8Array(ys.length));
  for (const [x1, y1, x2, y2] of cloths) {
    for (let i = xAt.get(x1); i < xAt.get(x2); i++) filled[i].fill(1, yAt.get(y1), yAt.get(y2));
  }
  let area = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let j = 0; j + 1 < ys.length; j++) {
      if (filled[i][j]) area += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]);
    }
  }
  return area;
}`,
    approach:
      "평면을 '상황이 바뀌는 좌표'로 잘라 띠마다 따로 계산하는 스위핑입니다. 좌표가 커도 서로 다른 좌표의 수만큼만 일합니다(좌표 압축).",
    keyIdea:
      "x좌표로 띠를 나누면 띠 안에서는 덮인 높이가 일정합니다. 그 높이는 y 구간을 합쳐 구합니다.",
    time: "O(n^2 log n)",
    space: "O(n)",
    note: "띠가 많아야 2n개이고, 띠마다 천 n장을 걸러 정렬합니다. 천이 많으면 세그먼트 트리로 O(n log n)까지 줄일 수 있습니다.",
    pitfalls: [
      "넓이를 모두 더하고 두 장씩의 겹침만 빼 세 장 이상 겹친 곳에서 틀립니다.",
      "좌표 범위 전체를 칸으로 칠해 메모리가 모자랍니다.",
    ],
  },
]);
