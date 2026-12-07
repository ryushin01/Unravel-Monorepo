// Lv.4 상급 문제 20개입니다. 다익스트라, 유니온 파인드, 위상 정렬, 최소 신장 트리, 트라이, 단조 스택·덱,
// 문자열 동적 계획법, 백트래킹, 비트마스크를 다룹니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 기대값은 손으로 적었고, level-4.test.ts가 기준 풀이·모범 답안·해설 코드로 모두 다시 확인합니다.
import { buildProblems, c } from "./shared";

// 큰 입력은 식으로 만들고, 답을 식으로 알 수 있는 모양만 씁니다.
// 한 줄로 이어진 길 1,000곳(0–1–2–…): 길마다 3분이면 끝에서 끝까지 999 × 3 = 2,997분
const lineRoads = Array.from({ length: 999 }, (_, i) => [i, i + 1, 3]);
// 한 줄로 이어진 베틀 20,000대: 마지막(19,999번째) 줄을 이어야 모두 이어진다
const lineLinks = Array.from({ length: 19_999 }, (_, i) => [i, i + 1]);
// 0, 1, 2, …로 늘어나는 실 5,000가닥
const rising = Array.from({ length: 5_000 }, (_, i) => i);
// 0부터 19,999까지 늘어나는 배열: 폭 100인 창의 최댓값은 언제나 오른쪽 끝 값이다
const climb = Array.from({ length: 20_000 }, (_, i) => i);
// 20,000곳을 둥글게 이은 고리(짝수 길이라 두 색으로 나뉜다)
const evenRing = Array.from({ length: 20_000 }, (_, i) => [i, (i + 1) % 20_000]);
// 길이 2짜리 줄로 한 줄로 이은 1,000곳: 모두 써야 하므로 999 × 2 = 1,998
const lineThreads = Array.from({ length: 999 }, (_, i) => [i, i + 1, 2]);
// 100 × 100 칸이 모두 1인 천
const flatCloth = Array.from({ length: 100 }, () => new Array<number>(100).fill(1));
// 1, 2, …, 20,000: i개를 본 뒤의 (아래) 중앙값은 ⌈i/2⌉, 그 합은 10,000 × 10,001
const counting = Array.from({ length: 20_000 }, (_, i) => i + 1);
// 0 → 1 → … → 19,999 → 10,000: 앞 10,000걸음은 꼬리, 뒤 10,000곳이 고리
const tailAndLoop = Array.from({ length: 20_000 }, (_, i) => (i === 19_999 ? 10_000 : i + 1));

export const level4Problems = buildProblems(4, [
  {
    slug: "dye-delivery",
    title: "염료 배달 가장 빠른 길",
    tags: ["그래프", "다익스트라", "힙"],
    summary: "길마다 걸리는 시간이 다를 때 가장 빨리 도착하는 시간을 구합니다.",
    story:
      "공방 `n`곳에 0번부터 번호가 붙어 있고, 길마다 지나는 데 걸리는 시간(분)이 다릅니다. 길은 양쪽으로 다닐 수 있습니다.\n\n**0번 공방**에서 **`n − 1`번 공방**까지 염료를 배달하는 가장 짧은 시간을 돌려주세요. 갈 수 없으면 `-1`을 돌려줍니다.",
    inputs: [
      "`n`: 공방 수 (1 이상 2,000 이하)",
      "`roads`: `[a, b, 분]` 배열 (0개 이상 10,000개 이하, 분은 1 이상 1,000 이하)",
    ],
    output: "가장 짧은 시간. 갈 수 없으면 -1",
    params: "n, roads",
    fallback: "-2",
    examples: [
      c(
        [
          4,
          [
            [0, 1, 1],
            [1, 3, 5],
            [0, 2, 2],
            [2, 3, 1],
          ],
        ],
        3,
      ),
      c([2, []], -1),
    ],
    hidden: [
      c([1, []], 0),
      c(
        [
          3,
          [
            [0, 1, 4],
            [1, 2, 4],
            [0, 2, 10],
          ],
        ],
        8,
      ),
      c(
        [
          3,
          [
            [0, 2, 7],
            [0, 1, 1],
            [1, 2, 1],
            [0, 2, 3],
          ],
        ],
        2,
      ),
      c(
        [
          5,
          [
            [0, 1, 2],
            [1, 2, 2],
            [3, 4, 1],
          ],
        ],
        -1,
      ),
      c(
        [
          4,
          [
            [0, 1, 1],
            [1, 2, 1],
            [2, 3, 1],
            [0, 3, 2],
          ],
        ],
        2,
      ),
      c([1_000, lineRoads], 2_997),
    ],
    reread:
      "길마다 시간이 달라서 '거치는 길의 수'가 적다고 빠른 것이 아닙니다. 그래서 너비 우선 탐색으로는 풀 수 없고, 시간을 기준으로 가까운 곳부터 확정해 나가야 합니다.",
    trace:
      "예시 1에서 0번에서 갈 수 있는 곳은 1번(1분)과 2번(2분)입니다. 가장 가까운 1번을 확정하고 3번까지 1 + 5 = 6분을 적어 둡니다. 다음으로 가까운 2번(2분)을 확정하면 3번까지 2 + 1 = 3분으로 더 짧아집니다. 답은 3입니다.",
    plan: "**다익스트라**는 '지금까지 알려진 시간이 가장 짧은 곳'을 꺼내 확정하고, 그곳을 거쳐 가는 이웃의 시간을 줄이는 일을 되풀이합니다. '가장 짧은 곳을 꺼내는 일'을 빠르게 하려고 최소 힙(우선순위 큐)을 씁니다. JavaScript에는 힙이 없으므로 배열로 직접 만듭니다.",
    edges: [
      "힙에서 꺼낸 시간이 이미 알려진 시간보다 길면 낡은 기록입니다. 건너뜁니다.",
      "같은 두 공방 사이에 길이 여러 개 있을 수 있습니다.",
      "공방이 하나뿐이면 0분입니다.",
    ],
    answer: `function solution(n, roads) {
  // graph[v]: v번 공방에서 갈 수 있는 [이웃, 걸리는 시간] 목록
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b, minutes] of roads) {
    // 양쪽으로 다닐 수 있으므로 두 방향 모두 넣는다.
    graph[a].push([b, minutes]);
    graph[b].push([a, minutes]);
  }

  // 최소 힙: [시간, 공방]을 시간이 짧은 것이 맨 위(0번 칸)에 오도록 담는다.
  // 자리 i의 부모는 (i - 1) >> 1, 두 자식은 2i + 1과 2i + 2다.
  const heap = [];
  const push = (item) => {
    heap.push(item);
    let i = heap.length - 1;
    // 부모보다 작으면 위로 올린다.
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (heap[parent][0] <= heap[i][0]) break;
      [heap[parent], heap[i]] = [heap[i], heap[parent]];
      i = parent;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      // 마지막 것을 맨 위에 올리고, 자식보다 크면 아래로 내린다.
      heap[0] = last;
      let i = 0;
      while (true) {
        let small = i;
        const left = 2 * i + 1;
        const right = 2 * i + 2;
        if (left < heap.length && heap[left][0] < heap[small][0]) small = left;
        if (right < heap.length && heap[right][0] < heap[small][0]) small = right;
        if (small === i) break;
        [heap[small], heap[i]] = [heap[i], heap[small]];
        i = small;
      }
    }
    return top;
  };

  // dist[v]: 0번에서 v번까지 지금까지 알려진 가장 짧은 시간
  const dist = new Array(n).fill(Infinity);
  dist[0] = 0;
  push([0, 0]);
  while (heap.length > 0) {
    const [time, v] = pop();
    // 더 짧은 길이 이미 알려졌다면 이 기록은 낡은 것이다.
    if (time > dist[v]) continue;
    // 도착지를 꺼냈다면 그 시간이 확정된 답이다.
    if (v === n - 1) return time;
    for (const [next, minutes] of graph[v]) {
      const candidate = time + minutes;
      // v를 거쳐 가는 길이 더 짧으면 고치고 힙에 넣는다.
      if (candidate < dist[next]) {
        dist[next] = candidate;
        push([candidate, next]);
      }
    }
  }
  return -1;
}`,
    reference: `function solution(n, roads) {
  const cost = Array.from({ length: n }, () => new Array(n).fill(Infinity));
  for (const [a, b, minutes] of roads) {
    cost[a][b] = Math.min(cost[a][b], minutes);
    cost[b][a] = Math.min(cost[b][a], minutes);
  }
  const dist = new Array(n).fill(Infinity);
  const done = new Array(n).fill(false);
  dist[0] = 0;
  for (let round = 0; round < n; round++) {
    let v = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (v === -1 || dist[i] < dist[v])) v = i;
    if (dist[v] === Infinity) break;
    done[v] = true;
    for (let w = 0; w < n; w++) dist[w] = Math.min(dist[w], dist[v] + cost[v][w]);
  }
  return dist[n - 1] === Infinity ? -1 : dist[n - 1];
}`,
    approach:
      "간선마다 비용이 다르고 음수가 없는 최단 거리 문제는 다익스트라입니다. 가까운 곳부터 차례로 확정하므로, 한 번 확정한 곳은 다시 볼 필요가 없습니다.",
    keyIdea:
      "힙에서 꺼낸 것이 지금 가장 가까운 곳입니다. 그 시간은 더 줄어들 수 없으므로 확정합니다.",
    time: "O(E log E)",
    space: "O(V + E)",
    note: "길 E개가 저마다 힙에 많아야 두 번 들어가고, 넣고 꺼낼 때마다 log E가 듭니다.",
    pitfalls: [
      "너비 우선 탐색으로 풀어 '길의 수가 적은 길'을 답으로 냅니다.",
      "낡은 기록(`time > dist[v]`)을 건너뛰지 않아 같은 곳을 여러 번 처리합니다.",
      "길을 한 방향으로만 넣습니다.",
    ],
  },
  {
    slug: "loom-links",
    title: "베틀이 모두 이어지는 순간",
    tags: ["유니온 파인드", "그래프"],
    summary: "줄을 하나씩 이어 갈 때 모든 베틀이 처음으로 한 묶음이 되는 때를 찾습니다.",
    story:
      "베틀 `n`대를 동력 줄로 하나씩 이어 갑니다. 줄로 이어진 베틀끼리는 한 묶음으로 함께 돌아갑니다.\n\n줄을 주어진 순서대로 이을 때, **몇 번째 줄을 이은 직후에** 모든 베틀이 한 묶음이 되는지 돌려주세요(1부터 셈). 처음부터 한 묶음이면 0, 끝까지 한 묶음이 되지 않으면 `-1`입니다.",
    inputs: [
      "`n`: 베틀 수 (1 이상 100,000 이하)",
      "`links`: `[a, b]` 배열 (0개 이상 200,000개 이하, 0 ≤ a, b < n)",
    ],
    output: "모두 이어지는 줄의 순번(1부터). 처음부터면 0, 끝까지 안 되면 -1",
    params: "n, links",
    fallback: "-2",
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
      c([3, [[0, 1]]], -1),
    ],
    hidden: [
      c([1, []], 0),
      c(
        [
          4,
          [
            [0, 1],
            [0, 1],
            [2, 3],
            [1, 2],
            [0, 3],
          ],
        ],
        4,
      ),
      c(
        [
          2,
          [
            [0, 1],
            [0, 1],
          ],
        ],
        1,
      ),
      c(
        [
          4,
          [
            [0, 1],
            [1, 0],
            [2, 3],
          ],
        ],
        -1,
      ),
      c(
        [
          5,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 4],
          ],
        ],
        4,
      ),
      c([20_000, lineLinks], 19_999),
    ],
    reread:
      "묶음의 수가 1이 되는 순간을 찾습니다. 처음에는 베틀마다 따로라 묶음이 `n`개이고, **서로 다른 묶음**을 잇는 줄을 이을 때마다 하나씩 줄어듭니다.",
    trace:
      "베틀 4대, 줄 `[0,1], [0,1], [2,3], [1,2], [0,3]`. 첫 줄로 묶음 3개, 둘째 줄은 이미 같은 묶음이라 그대로 3개, 셋째 줄로 2개, 넷째 줄로 1개가 됩니다. 답은 4입니다.",
    plan: "'두 베틀이 같은 묶음인가'와 '두 묶음을 합친다'를 빠르게 하는 자료 구조가 **유니온 파인드**입니다. 베틀마다 '대표'를 가리키는 배열을 두고, 대표가 같으면 같은 묶음입니다. 대표를 찾으며 지나온 베틀이 곧바로 대표를 가리키게 고치면(경로 압축) 다음부터 빨라집니다.",
    edges: [
      "베틀이 한 대면 줄 없이도 한 묶음이므로 0입니다.",
      "이미 같은 묶음을 잇는 줄은 묶음 수를 줄이지 않습니다.",
    ],
    answer: `function solution(n, links) {
  // parent[v]: v가 가리키는 베틀. 자기 자신을 가리키면 그 묶음의 대표다.
  const parent = Array.from({ length: n }, (_, v) => v);
  // v가 속한 묶음의 대표를 찾는다.
  const find = (v) => {
    let root = v;
    while (parent[root] !== root) root = parent[root];
    // 경로 압축: 지나온 베틀이 모두 대표를 바로 가리키게 한다.
    while (parent[v] !== root) {
      const next = parent[v];
      parent[v] = root;
      v = next;
    }
    return root;
  };
  // 아직 따로 떨어진 묶음의 수
  let groups = n;
  if (groups === 1) return 0;
  for (let i = 0; i < links.length; i++) {
    const a = find(links[i][0]);
    const b = find(links[i][1]);
    // 대표가 같으면 이미 한 묶음이다.
    if (a === b) continue;
    // 한쪽 대표를 다른 쪽에 붙이면 두 묶음이 하나가 된다.
    parent[a] = b;
    groups--;
    // 순번은 1부터 센다.
    if (groups === 1) return i + 1;
  }
  return -1;
}`,
    reference: `function solution(n, links) {
  const joined = (count) => {
    const graph = Array.from({ length: n }, () => []);
    for (let i = 0; i < count; i++) {
      graph[links[i][0]].push(links[i][1]);
      graph[links[i][1]].push(links[i][0]);
    }
    const seen = new Uint8Array(n);
    const stack = [0];
    seen[0] = 1;
    let reached = 1;
    while (stack.length) {
      for (const next of graph[stack.pop()]) {
        if (!seen[next]) {
          seen[next] = 1;
          reached++;
          stack.push(next);
        }
      }
    }
    return reached === n;
  };
  if (!joined(links.length)) return -1;
  let low = 0;
  let high = links.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (joined(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
    approach:
      "묶음이 합쳐지기만 하고 나뉘지 않는 문제는 유니온 파인드가 맞습니다. 줄을 이을 때마다 탐색을 다시 하지 않아도 됩니다.",
    keyIdea: "대표가 다른 두 묶음을 합칠 때만 묶음 수를 줄입니다. 1이 되는 순간이 답입니다.",
    time: "O((n + m) α(n))",
    space: "O(n)",
    note: "α는 아커만 함수의 역함수로, 실제로는 5를 넘지 않는 거의 상수입니다.",
    pitfalls: [
      "줄을 이을 때마다 전체를 탐색해 O(m × n)이 됩니다.",
      "대표가 아니라 `parent[a] === parent[b]`로 비교합니다.",
      "베틀이 한 대일 때를 -1로 답합니다.",
    ],
  },
  {
    slug: "process-order",
    title: "공정 순서 정하기",
    tags: ["그래프", "위상 정렬"],
    summary: "먼저 해야 하는 공정을 지키면서 번호가 작은 것부터 하는 순서를 구합니다.",
    story:
      "작품 하나를 만드는 공정이 `n`개 있고, 0번부터 번호가 붙어 있습니다. 규칙 `[a, b]`는 **a를 끝내야 b를 시작할 수 있다**는 뜻입니다.\n\n규칙을 모두 지키는 순서 가운데, 할 수 있는 공정이 여럿이면 **번호가 가장 작은 것부터** 하는 순서를 돌려주세요. 규칙이 서로 물려 있어 끝낼 수 없으면 빈 배열을 돌려줍니다.",
    inputs: ["`n`: 공정 수 (1 이상 100 이하)", "`rules`: `[a, b]` 배열 (0개 이상 2,000개 이하)"],
    output: "공정 번호를 하는 순서대로 담은 배열. 불가능하면 빈 배열",
    params: "n, rules",
    fallback: "[-1]",
    examples: [
      c(
        [
          3,
          [
            [0, 1],
            [0, 2],
          ],
        ],
        [0, 1, 2],
      ),
      c(
        [
          2,
          [
            [0, 1],
            [1, 0],
          ],
        ],
        [],
      ),
    ],
    hidden: [
      c([1, []], [0]),
      c(
        [
          4,
          [
            [3, 0],
            [2, 1],
          ],
        ],
        [2, 1, 3, 0],
      ),
      c([3, []], [0, 1, 2]),
      c(
        [
          4,
          [
            [1, 0],
            [2, 0],
            [3, 0],
          ],
        ],
        [1, 2, 3, 0],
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
        [],
      ),
      c(
        [
          5,
          [
            [4, 3],
            [3, 2],
            [2, 1],
            [1, 0],
          ],
        ],
        [4, 3, 2, 1, 0],
      ),
    ],
    reread:
      "어떤 공정을 시작하려면 그 앞에 와야 하는 공정이 **모두** 끝나 있어야 합니다. 공정마다 '아직 끝나지 않은 선행 공정의 수'를 세어 두면, 그 수가 0인 공정이 지금 할 수 있는 공정입니다.",
    trace:
      "공정 4개, 규칙 `[3,0], [2,1]`. 선행이 없는 공정은 2번과 3번입니다. 작은 2번을 합니다. 그러면 1번의 선행이 사라져 할 수 있는 공정은 1번과 3번이 됩니다. 1번, 3번, 그리고 0번 순서로 `[2, 1, 3, 0]`입니다.",
    plan: "선행 수가 0인 공정 가운데 가장 작은 번호를 고르고, 그 공정을 끝내면 뒤따르는 공정들의 선행 수를 1씩 줄입니다. 이것을 n번 되풀이합니다. 중간에 고를 공정이 없으면 규칙이 고리를 이룬 것입니다. 이런 줄 세우기를 **위상 정렬**이라고 합니다.",
    edges: [
      "고를 공정이 없는데 아직 남은 공정이 있으면 규칙이 서로 물린 것입니다.",
      "같은 규칙이 두 번 나오면 선행 수도 두 번 세고 두 번 줄입니다.",
    ],
    answer: `function solution(n, rules) {
  // after[v]: v를 끝낸 뒤에야 시작할 수 있는 공정들
  const after = Array.from({ length: n }, () => []);
  // waiting[v]: v 앞에 와야 하는데 아직 끝나지 않은 공정의 수
  const waiting = new Array(n).fill(0);
  for (const [a, b] of rules) {
    after[a].push(b);
    waiting[b]++;
  }
  const done = new Array(n).fill(false);
  const order = [];
  // 공정은 n개이므로 n번 고른다.
  for (let round = 0; round < n; round++) {
    // 아직 하지 않았고 선행이 모두 끝난 공정 가운데 번호가 가장 작은 것을 찾는다.
    let pick = -1;
    for (let v = 0; v < n; v++) {
      if (!done[v] && waiting[v] === 0) {
        pick = v;
        break; // 작은 번호부터 보므로 처음 찾은 것이 가장 작다.
      }
    }
    // 고를 것이 없다면 남은 공정들이 서로를 기다리고 있다(고리).
    if (pick === -1) return [];
    done[pick] = true;
    order.push(pick);
    // 이 공정이 끝났으니 뒤따르는 공정들의 선행 수를 줄인다.
    for (const next of after[pick]) waiting[next]--;
  }
  return order;
}`,
    reference: `function solution(n, rules) {
  const left = new Set(Array.from({ length: n }, (_, v) => v));
  const order = [];
  while (left.size) {
    const ready = [...left].filter((v) => !rules.some(([a, b]) => b === v && left.has(a)));
    if (ready.length === 0) return [];
    const pick = Math.min(...ready);
    left.delete(pick);
    order.push(pick);
  }
  return order;
}`,
    approach:
      "'앞뒤 관계를 지키며 한 줄로 세우기'는 위상 정렬입니다. 선행 수(진입 차수)가 0인 것을 꺼내고, 꺼낸 것이 풀어 주는 것들의 선행 수를 줄여 나갑니다.",
    keyIdea: "선행 수가 0인 공정만 고를 수 있습니다. 고를 것이 없는데 남은 것이 있으면 고리입니다.",
    time: "O(n^2 + m)",
    space: "O(n + m)",
    note: "공정마다 가장 작은 번호를 찾느라 n번 훑습니다. 공정이 많으면 최소 힙으로 O((n + m) log n)까지 줄일 수 있습니다.",
    pitfalls: [
      "고리가 있는지 확인하지 않고 일부만 담은 순서를 돌려줍니다.",
      "깊이 우선 탐색으로 정렬해 '번호가 작은 것부터' 조건을 지키지 못합니다.",
    ],
  },
  {
    slug: "rising-threads",
    title: "점점 길어지는 실 고르기",
    tags: ["동적 계획법", "이분 탐색"],
    summary: "순서를 지키며 길이가 계속 늘어나게 고를 수 있는 실의 최대 개수를 구합니다.",
    story:
      "한 줄로 걸린 실 가운데 몇 가닥을 **걸린 순서를 바꾸지 않고** 골라, 길이가 **계속 길어지는** 장식을 만들려고 합니다. 같은 길이가 이어지면 안 됩니다.\n\n고를 수 있는 실의 최대 개수를 돌려주세요.",
    inputs: [
      "`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 0 이상 1,000,000,000 이하)",
    ],
    output: "가장 긴 증가하는 부분 수열의 길이",
    params: "lengths",
    fallback: "0",
    examples: [c([[3, 1, 4, 1, 5, 9, 2, 6]], 4), c([[5, 4, 3]], 1)],
    hidden: [
      c([[7]], 1),
      c([[1, 2, 3, 4]], 4),
      c([[2, 2, 2]], 1),
      c([[10, 1, 2, 11, 3, 4]], 4),
      c([[1, 3, 2, 4, 3, 5]], 4),
      c([rising], 5_000),
      c([[...rising].reverse()], 1),
    ],
    reread:
      "이웃한 실만 고르는 것이 아닙니다. 중간을 건너뛰어도 되지만 순서는 지켜야 하고, 길이는 **엄격히** 커져야 합니다.",
    trace:
      "`[10, 1, 2, 11, 3, 4]`. '길이 k짜리 장식의 마지막 값으로 가능한 가장 작은 값'을 적어 갑니다. 10 → `[10]`, 1 → `[1]`, 2 → `[1, 2]`, 11 → `[1, 2, 11]`, 3 → `[1, 2, 3]`(11을 3으로 바꿈), 4 → `[1, 2, 3, 4]`. 길이는 4입니다.",
    plan: "`tails[k]`를 '길이 k + 1인 증가 수열의 마지막 값 가운데 가장 작은 것'으로 둡니다. 마지막 값이 작을수록 뒤에 더 많은 실을 붙일 수 있기 때문입니다. `tails`는 늘 오름차순이므로, 새 실이 들어갈 자리를 **이분 탐색**으로 찾습니다. 맨 끝보다 크면 붙이고, 아니면 자기 이상인 첫 칸을 자기로 바꿉니다.",
    edges: [
      "같은 길이는 이을 수 없으므로 '이상인 첫 칸'을 바꿉니다(초과가 아님).",
      "`tails` 자체가 실제 답 수열은 아닙니다. 길이만 맞습니다.",
    ],
    answer: `function solution(lengths) {
  // tails[k]: 길이 k + 1인 증가 수열들의 "마지막 값" 가운데 가장 작은 것. 늘 오름차순이다.
  const tails = [];
  for (const length of lengths) {
    // tails에서 length 이상인 첫 자리를 이분 탐색으로 찾는다.
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const mid = (low + high) >> 1; // 2로 나눠 내림하는 것과 같다.
      if (tails[mid] >= length) high = mid;
      else low = mid + 1;
    }
    // low가 tails의 길이와 같으면 모든 값보다 크다는 뜻이라 맨 뒤에 붙는다.
    // 그렇지 않으면 그 칸을 더 작은 값으로 바꿔 뒤에 붙일 여지를 넓힌다.
    tails[low] = length;
  }
  return tails.length;
}`,
    reference: `function solution(lengths) {
  const best = new Array(lengths.length).fill(1);
  let longest = 0;
  for (let i = 0; i < lengths.length; i++) {
    for (let j = 0; j < i; j++) {
      if (lengths[j] < lengths[i] && best[j] + 1 > best[i]) best[i] = best[j] + 1;
    }
    if (best[i] > longest) longest = best[i];
  }
  return longest;
}`,
    approach:
      "'i번에서 끝나는 가장 긴 수열'로 풀면 O(n²)입니다. 길이별로 '가장 작은 마지막 값'만 기억하면 이분 탐색으로 O(n log n)이 됩니다.",
    keyIdea: "같은 길이의 수열이라면 마지막 값이 작은 쪽이 언제나 유리합니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "실마다 이분 탐색(log n)을 한 번 합니다.",
    pitfalls: [
      "초과인 첫 칸을 바꿔 같은 길이를 이어 붙입니다.",
      "O(n²) 풀이로 큰 입력에서 시간 초과가 납니다.",
    ],
  },
  {
    slug: "cart-load",
    title: "수레에 실 싣기",
    tags: ["동적 계획법", "배낭"],
    summary: "무게 한도 안에서 값어치의 합이 가장 크게 실을 고릅니다.",
    story:
      "장터에 가져갈 실을 수레에 싣습니다. 실 묶음마다 `[무게, 값어치]`가 있고, 수레는 무게 `capacity`까지 실을 수 있습니다. 묶음을 쪼갤 수는 없습니다.\n\n실을 수 있는 묶음들의 **값어치 합의 최댓값**을 돌려주세요.",
    inputs: [
      "`bundles`: `[무게, 값어치]` 배열 (0개 이상 100개 이하, 무게와 값어치는 1 이상 1,000 이하)",
      "`capacity`: 수레의 한도 (0 이상 10,000 이하)",
    ],
    output: "값어치 합의 최댓값",
    params: "bundles, capacity",
    fallback: "-1",
    examples: [
      c(
        [
          [
            [2, 3],
            [3, 4],
            [4, 5],
          ],
          5,
        ],
        7,
      ),
      c([[[5, 10]], 4], 0),
    ],
    hidden: [
      c([[], 10], 0),
      c(
        [
          [
            [1, 1],
            [1, 1],
            [1, 1],
          ],
          2,
        ],
        2,
      ),
      c(
        [
          [
            [3, 5],
            [3, 5],
            [3, 5],
          ],
          9,
        ],
        15,
      ),
      c(
        [
          [
            [1, 2],
            [2, 2],
            [3, 10],
          ],
          3,
        ],
        10,
      ),
      c(
        [
          [
            [4, 10],
            [3, 7],
            [2, 5],
            [1, 1],
          ],
          6,
        ],
        15,
      ),
      c(
        [
          [
            [10, 100],
            [1, 1],
          ],
          10,
        ],
        100,
      ),
    ],
    reread:
      "'값어치가 큰 것부터'나 '무게 대비 값어치가 좋은 것부터'가 늘 맞지는 않습니다. 묶음마다 **싣는다/안 싣는다**를 모두 따져야 합니다.",
    trace:
      "`[2,3], [3,4], [4,5]`, 한도 5. 무게 2와 3을 실으면 값어치 7, 무게 4만 실으면 5입니다. 7이 최대입니다.",
    plan: "`best[w]`를 '무게 w 이하로 실었을 때의 최대 값어치'로 둡니다. 묶음 하나를 볼 때 `best[w] = max(best[w], best[w − 무게] + 값어치)`로 고칩니다. **w를 큰 쪽에서 작은 쪽으로** 돌아야 같은 묶음을 두 번 싣지 않습니다.",
    edges: [
      "무게를 작은 쪽부터 돌면 같은 묶음을 여러 번 실은 것이 됩니다.",
      "아무것도 실을 수 없으면 0입니다.",
    ],
    answer: `function solution(bundles, capacity) {
  // best[w]: 무게 합이 w 이하일 때 얻을 수 있는 가장 큰 값어치
  const best = new Array(capacity + 1).fill(0);
  for (const [weight, value] of bundles) {
    // 큰 무게에서 작은 무게 쪽으로 돈다.
    // 그래야 best[w - weight]가 "이 묶음을 보기 전"의 값이라 같은 묶음을 두 번 싣지 않는다.
    for (let w = capacity; w >= weight; w--) {
      const withThis = best[w - weight] + value;
      if (withThis > best[w]) best[w] = withThis;
    }
  }
  return best[capacity];
}`,
    reference: `function solution(bundles, capacity) {
  let best = 0;
  const pick = (index, room, value) => {
    if (value > best) best = value;
    for (let i = index; i < bundles.length; i++) {
      if (bundles[i][0] <= room) pick(i + 1, room - bundles[i][0], value + bundles[i][1]);
    }
  };
  pick(0, capacity, 0);
  return best;
}`,
    approach:
      "쪼갤 수 없는 물건을 한도 안에서 고르는 0/1 배낭 문제입니다. 무게별 최선을 표로 들고, 물건을 하나씩 반영합니다.",
    keyIdea: "무게를 **거꾸로** 돌며 `best[w] = max(best[w], best[w − 무게] + 값어치)`.",
    time: "O(n × capacity)",
    space: "O(capacity)",
    note: "묶음 n개마다 무게 capacity개를 한 번씩 고칩니다.",
    pitfalls: [
      "무게 대비 값어치가 좋은 것부터 담는 탐욕법을 씁니다.",
      "무게를 작은 쪽부터 돌아 같은 묶음을 여러 번 싣습니다.",
    ],
  },
  {
    slug: "pattern-edits",
    title: "무늬 고쳐 쓰기",
    tags: ["동적 계획법", "문자열"],
    summary: "한 무늬를 다른 무늬로 바꾸는 데 필요한 가장 적은 고침 횟수를 구합니다.",
    story:
      "무늬를 기호 문자열로 적습니다. 한 번에 할 수 있는 일은 기호 하나를 **넣기**, **빼기**, **바꾸기** 가운데 하나입니다.\n\n무늬 `a`를 무늬 `b`로 바꾸는 데 필요한 가장 적은 횟수를 돌려주세요.",
    inputs: ["`a`, `b`: 영문 소문자로 된 문자열 (각각 길이 0 이상 1,000 이하)"],
    output: "가장 적은 고침 횟수",
    params: "a, b",
    fallback: "-1",
    examples: [c(["silk", "milk"], 1), c(["loom", ""], 4)],
    hidden: [
      c(["", ""], 0),
      c(["abc", "abc"], 0),
      c(["knit", "knot"], 1),
      c(["thread", "tread"], 1),
      c(["weave", "waves"], 2),
      c(["abc", "cba"], 2),
      c(["a".repeat(1000), "b".repeat(1000)], 1000),
    ],
    reread:
      "두 문자열의 **앞부분끼리**를 맞추는 작은 문제로 나눌 수 있습니다. `a`의 앞 i글자를 `b`의 앞 j글자로 바꾸는 횟수를 생각합니다.",
    trace:
      "`weave` → `waves`. 둘째 글자 e를 빼면 `wave`, 끝에 s를 넣으면 `waves`입니다. 2번입니다.",
    plan: "`cost[i][j]`를 '`a`의 앞 i글자를 `b`의 앞 j글자로 바꾸는 최소 횟수'로 둡니다. 마지막 글자가 같으면 `cost[i−1][j−1]` 그대로이고, 다르면 바꾸기(`[i−1][j−1]`), 빼기(`[i−1][j]`), 넣기(`[i][j−1]`) 가운데 가장 작은 값에 1을 더합니다. 바로 윗줄만 있으면 되므로 두 줄만 들고 계산합니다.",
    edges: [
      "한쪽이 빈 문자열이면 다른 쪽의 길이만큼 넣거나 뺍니다.",
      "첫 줄과 첫 칸(빈 문자열에서 시작)의 값을 먼저 채웁니다.",
    ],
    answer: `function solution(a, b) {
  // prev[j]: a의 앞 (i - 1)글자를 b의 앞 j글자로 바꾸는 최소 횟수
  // 처음에는 i = 0, 곧 빈 문자열에서 b의 앞 j글자를 만드는 것이므로 j번 넣는다.
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    // a의 앞 i글자를 빈 문자열로 바꾸려면 i번 뺀다.
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        // 마지막 글자가 같으면 그 글자는 그대로 두고 앞부분만 맞추면 된다.
        row.push(prev[j - 1]);
      } else {
        // 바꾸기(prev[j - 1]), 빼기(prev[j]), 넣기(row[j - 1]) 중 가장 싼 것 + 1
        row.push(1 + Math.min(prev[j - 1], prev[j], row[j - 1]));
      }
    }
    // 방금 만든 줄이 다음 차례의 윗줄이 된다.
    prev = row;
  }
  return prev[b.length];
}`,
    reference: `function solution(a, b) {
  const cost = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length; i >= 0; i--) {
    for (let j = b.length; j >= 0; j--) {
      if (i === a.length) cost[i][j] = b.length - j;
      else if (j === b.length) cost[i][j] = a.length - i;
      else if (a[i] === b[j]) cost[i][j] = cost[i + 1][j + 1];
      else cost[i][j] = 1 + Math.min(cost[i + 1][j + 1], cost[i + 1][j], cost[i][j + 1]);
    }
  }
  return cost[0][0];
}`,
    approach:
      "두 문자열을 맞추는 문제는 '앞 i글자와 앞 j글자'로 표를 만드는 2차원 동적 계획법입니다. 편집 거리라고 부릅니다.",
    keyIdea: "마지막 글자가 같으면 대각선 값 그대로, 다르면 세 방향(대각선·위·왼쪽)의 최솟값 + 1.",
    time: "O(n × m)",
    space: "O(m)",
    note: "표의 칸 n × m개를 한 번씩 채우고, 두 줄만 기억합니다.",
    pitfalls: [
      "글자가 다른 자리의 수만 세어 길이가 다른 경우를 놓칩니다.",
      "빈 문자열에 해당하는 첫 줄·첫 칸을 채우지 않습니다.",
    ],
  },
  {
    slug: "shared-motif",
    title: "두 도안에 함께 든 무늬",
    tags: ["동적 계획법", "문자열"],
    summary: "두 문자열에서 순서를 지키며 함께 고를 수 있는 글자의 최대 개수를 구합니다.",
    story:
      "두 도안을 기호 문자열로 적었습니다. 두 도안에서 기호를 몇 개씩 지워 **같은 문자열**을 남기려고 합니다. 남은 기호의 순서는 바꿀 수 없습니다.\n\n남길 수 있는 가장 긴 문자열의 길이를 돌려주세요.",
    inputs: ["`a`, `b`: 영문 소문자로 된 문자열 (각각 길이 0 이상 1,000 이하)"],
    output: "가장 긴 공통 부분 수열의 길이",
    params: "a, b",
    fallback: "-1",
    examples: [c(["ribbon", "robin"], 3), c(["silk", "wool"], 1)],
    hidden: [
      c(["", "abc"], 0),
      c(["abc", "abc"], 3),
      c(["abc", "def"], 0),
      c(["aab", "aba"], 2),
      c(["stitch", "switch"], 5),
      c(["xyz", "zyx"], 1),
      c(["ab".repeat(500), "ba".repeat(500)], 999),
    ],
    reread:
      "이어져 있을 필요는 없지만 **순서**는 지켜야 합니다. `ribbon`과 `robin`에서는 `r`, `i`, `n`(또는 `r`, `b`, `n`)을 남길 수 있습니다.",
    trace:
      "`aab`와 `aba`. 첫 글자 a끼리 짝짓고, `ab`와 `ba`에서 하나를 더 고르면 길이 2입니다. 3은 될 수 없습니다(두 문자열이 다르므로).",
    plan: "`best[i][j]`를 '`a`의 앞 i글자와 `b`의 앞 j글자의 답'으로 둡니다. 마지막 글자가 같으면 짝지어 `best[i−1][j−1] + 1`, 다르면 한쪽의 마지막 글자를 버린 두 경우(`[i−1][j]`, `[i][j−1]`) 가운데 큰 값입니다.",
    edges: [
      "한쪽이 빈 문자열이면 0입니다.",
      "이어진 공통 부분(부분 문자열)을 구하는 문제가 아닙니다.",
    ],
    answer: `function solution(a, b) {
  // prev[j]: a의 앞 (i - 1)글자와 b의 앞 j글자에서 함께 남길 수 있는 최대 길이
  let prev = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    // 0번 칸은 b가 빈 문자열인 경우라 늘 0이다.
    const row = [0];
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        // 마지막 글자가 같으면 둘을 짝짓고, 그 앞부분의 답에 1을 더한다.
        row.push(prev[j - 1] + 1);
      } else {
        // 다르면 둘 중 한 글자는 버려야 한다. 더 나은 쪽을 고른다.
        row.push(Math.max(prev[j], row[j - 1]));
      }
    }
    prev = row;
  }
  return prev[b.length];
}`,
    reference: `function solution(a, b) {
  const best = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      best[i][j] = a[i] === b[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  return best[0][0];
}`,
    approach:
      "편집 거리와 같은 틀의 2차원 동적 계획법입니다. 최장 공통 부분 수열(LCS)이라고 하며, 파일 비교(diff)의 바탕이 됩니다.",
    keyIdea: "마지막 글자가 같으면 대각선 + 1, 다르면 위와 왼쪽 가운데 큰 값.",
    time: "O(n × m)",
    space: "O(m)",
    note: "표의 칸 n × m개를 한 번씩 채웁니다.",
    pitfalls: [
      "이어진 구간만 인정해 `ribbon`·`robin`에서 1을 돌려줍니다.",
      "글자가 다를 때도 대각선 값을 써서 답이 작게 나옵니다.",
    ],
  },
  {
    slug: "label-prefixes",
    title: "이름표 앞머리 세기",
    tags: ["트라이", "문자열"],
    summary: "주어진 앞머리로 시작하는 이름이 몇 개인지 트라이로 빠르게 셉니다.",
    story:
      "실패 이름표가 많습니다. 손님이 이름의 앞부분만 말하면, 그 글자로 **시작하는** 이름표가 몇 개인지 바로 답해야 합니다.\n\n질문마다 그 앞머리로 시작하는 이름의 수를 순서대로 담은 배열을 돌려주세요. 같은 이름이 여러 번 있으면 저마다 셉니다.",
    inputs: [
      "`names`: 이름 배열 (0개 이상 10,000개 이하, 영문 소문자, 길이 1 이상 20 이하)",
      "`prefixes`: 앞머리 배열 (1개 이상 50개 이하, 영문 소문자, 길이 1 이상 20 이하)",
    ],
    output: "앞머리마다의 이름 수 배열",
    params: "names, prefixes",
    fallback: "[]",
    examples: [
      c(
        [
          ["silk", "silver", "loom"],
          ["sil", "lo", "x"],
        ],
        [2, 1, 0],
      ),
      c([["a"], ["a", "aa"]], [1, 0]),
    ],
    hidden: [
      c([[], ["a"]], [0]),
      c(
        [
          ["loom", "loom"],
          ["loom", "l"],
        ],
        [2, 2],
      ),
      c(
        [
          ["knit", "knot", "knob", "kit"],
          ["kn", "kno", "k", "ki", "kb"],
        ],
        [3, 2, 4, 1, 0],
      ),
      c([["abc"], ["abcd", "ab"]], [0, 1]),
      c(
        [
          ["wool", "wood", "word"],
          ["wo", "woo", "wor", "w"],
        ],
        [3, 2, 1, 3],
      ),
    ],
    reread:
      "질문마다 모든 이름을 `startsWith`로 확인하면 이름 수 × 질문 수만큼 비교합니다. 이름을 **한 번 정리**해 두고 질문에는 앞머리 길이만큼만 걸어가고 싶습니다.",
    trace:
      "`silk`, `silver`, `loom`을 글자 나무에 넣습니다. s → i → l 까지는 두 이름이 같은 가지를 지나므로 그 마디의 수가 2입니다. `sil`을 물으면 그 마디까지 내려가 2를 읽습니다.",
    plan: "**트라이**는 글자 하나가 가지 하나인 나무입니다. 이름을 넣을 때 지나가는 마디마다 '이 마디를 지난 이름의 수'를 1씩 올립니다. 질문은 앞머리 글자를 따라 내려가 그 수를 읽으면 됩니다. 가지가 없으면 0입니다.",
    edges: [
      "앞머리가 이름보다 길면 가지가 끊기므로 0입니다.",
      "같은 이름이 여러 번 나오면 지날 때마다 셉니다.",
    ],
    answer: `function solution(names, prefixes) {
  // 마디 하나는 { count: 이 마디를 지난 이름의 수, next: 글자 → 다음 마디 }다.
  const makeNode = () => ({ count: 0, next: new Map() });
  const root = makeNode();
  // 이름을 한 글자씩 따라 내려가며 가지를 만들고 수를 올린다.
  for (const name of names) {
    let node = root;
    for (const letter of name) {
      // 이 글자로 가는 가지가 없으면 새로 만든다.
      if (!node.next.has(letter)) node.next.set(letter, makeNode());
      node = node.next.get(letter);
      // 이 마디까지의 글자가 곧 이 이름의 앞머리다.
      node.count++;
    }
  }
  return prefixes.map((prefix) => {
    let node = root;
    for (const letter of prefix) {
      node = node.next.get(letter);
      // 가지가 없다면 이 앞머리로 시작하는 이름이 없다.
      if (node === undefined) return 0;
    }
    return node.count;
  });
}`,
    reference: `function solution(names, prefixes) {
  return prefixes.map((prefix) => names.filter((name) => name.startsWith(prefix)).length);
}`,
    approach:
      "많은 문자열에 대해 '앞머리가 같은 것'을 다루면 트라이를 떠올립니다. 준비는 전체 글자 수만큼, 질문은 앞머리 길이만큼 걸립니다.",
    keyIdea:
      "이름을 넣으며 지나는 마디마다 수를 올려 두면, 앞머리의 마지막 마디가 답을 들고 있습니다.",
    time: "O(L + Q)",
    space: "O(L)",
    note: "L은 모든 이름의 글자 수 합, Q는 모든 앞머리의 글자 수 합입니다.",
    pitfalls: [
      "이름의 끝 마디에만 수를 올려 앞머리 질문에 답하지 못합니다.",
      "가지가 없을 때 `undefined.count`를 읽어 오류가 납니다.",
    ],
  },
  {
    slug: "widest-cut",
    title: "가장 넓게 자를 수 있는 천",
    tags: ["스택", "단조 스택"],
    summary: "막대 그래프 모양의 천에서 잘라 낼 수 있는 가장 넓은 직사각형을 구합니다.",
    story:
      "폭이 1인 천 조각이 나란히 붙어 있고, 조각마다 높이가 다릅니다. 여기서 **직사각형 한 장**을 가장 넓게 잘라 내려고 합니다. 직사각형은 이웃한 조각들에 걸쳐 있어야 하고, 높이는 그 조각들 가운데 가장 낮은 것을 넘을 수 없습니다.\n\n잘라 낼 수 있는 직사각형의 가장 큰 넓이를 돌려주세요.",
    inputs: ["`heights`: 조각 높이 배열 (1개 이상 100,000개 이하, 각 값은 0 이상 10,000 이하)"],
    output: "가장 큰 직사각형의 넓이",
    params: "heights",
    fallback: "-1",
    examples: [c([[3, 1, 4, 4, 2]], 8), c([[5]], 5)],
    hidden: [
      c([[1, 1, 1, 1]], 4),
      c([[1, 2, 3, 4]], 6),
      c([[4, 3, 2, 1]], 6),
      c([[2, 0, 2]], 2),
      c([[3, 6, 5, 7, 4, 8, 1, 0]], 20),
      c([new Array(5_000).fill(5)], 25_000),
    ],
    reread:
      "어떤 조각의 높이를 그대로 쓰는 직사각형은, 그 조각보다 **낮은 조각을 만나기 전까지** 왼쪽·오른쪽으로 넓힐 수 있습니다.",
    trace:
      "`[3, 1, 4, 4, 2]`. 높이 4를 쓰면 두 조각에 걸쳐 8, 높이 2를 쓰면 `4, 4, 2` 세 조각에 걸쳐 6, 높이 1을 쓰면 다섯 조각 모두에 걸쳐 5입니다. 가장 큰 값은 8입니다.",
    plan: "스택에 **높이가 낮은 것부터 높아지는 순서로** 조각의 자리를 쌓습니다. 지금 조각이 스택 맨 위보다 낮으면, 맨 위 조각은 오른쪽으로 더 넓힐 수 없다는 뜻이므로 꺼내서 넓이를 계산합니다. 그 조각의 왼쪽 끝은 스택에 남은 다음 조각의 바로 오른쪽입니다. 끝에 높이 0짜리 조각을 하나 덧붙이면 스택에 남은 것도 모두 처리됩니다.",
    edges: [
      "끝까지 스택에 남은 조각을 처리해야 합니다(높이 0을 덧붙임).",
      "스택이 비면 왼쪽 끝은 맨 처음(0번)입니다.",
    ],
    answer: `function solution(heights) {
  // 끝에 높이 0을 덧붙여, 스택에 남은 조각을 모두 꺼내게 한다. 원래 배열은 건드리지 않는다.
  const bars = [...heights, 0];
  // 높이가 점점 높아지는 조각의 자리 번호를 쌓는다.
  const stack = [];
  let best = 0;
  for (let i = 0; i < bars.length; i++) {
    // 지금 조각이 맨 위 조각보다 낮으면, 맨 위 조각은 여기서 오른쪽이 막힌다.
    while (stack.length > 0 && bars[stack[stack.length - 1]] > bars[i]) {
      const height = bars[stack.pop()];
      // 왼쪽 끝: 스택에 남은 조각(더 낮은 조각)의 바로 오른쪽. 스택이 비었으면 0번부터다.
      const left = stack.length > 0 ? stack[stack.length - 1] + 1 : 0;
      // 오른쪽 끝은 i - 1이므로 폭은 i - left다.
      const area = height * (i - left);
      if (area > best) best = area;
    }
    stack.push(i);
  }
  return best;
}`,
    reference: `function solution(heights) {
  let best = 0;
  for (let left = 0; left < heights.length; left++) {
    let lowest = Infinity;
    for (let right = left; right < heights.length; right++) {
      if (heights[right] < lowest) lowest = heights[right];
      if (lowest === 0) break;
      const area = lowest * (right - left + 1);
      if (area > best) best = area;
    }
  }
  return best;
}`,
    approach:
      "조각마다 '이 높이로 얼마나 넓힐 수 있는가'를 구하는 문제입니다. 단조 스택을 쓰면 조각마다 왼쪽·오른쪽 한계를 한 번의 훑기로 알 수 있습니다.",
    keyIdea: "스택에서 꺼내는 순간, 오른쪽 한계는 지금 자리이고 왼쪽 한계는 스택의 새 맨 위입니다.",
    time: "O(n)",
    space: "O(n)",
    note: "조각마다 스택에 한 번 들어가고 한 번 나옵니다.",
    pitfalls: [
      "폭을 `i - 꺼낸 자리`로 계산해 왼쪽으로 넓힐 수 있는 부분을 빼먹습니다.",
      "끝까지 남은 조각을 처리하지 않아 오름차순 입력에서 틀립니다.",
    ],
  },
  {
    slug: "pin-cushion",
    title: "바늘꽂이에 바늘 꽂기",
    tags: ["백트래킹"],
    summary:
      "n × n 바늘꽂이에 서로 같은 줄·대각선에 놓이지 않게 바늘 n개를 꽂는 방법의 수를 셉니다.",
    story:
      "`n × n` 칸짜리 바늘꽂이에 바늘 `n`개를 꽂습니다. 실이 엉키지 않으려면 어느 두 바늘도 **같은 가로줄, 같은 세로줄, 같은 대각선**에 있으면 안 됩니다.\n\n꽂는 방법이 몇 가지인지 돌려주세요.",
    inputs: ["`n`: 바늘꽂이의 크기 (1 이상 9 이하)"],
    output: "꽂는 방법의 수",
    params: "n",
    fallback: "-1",
    examples: [c([4], 2), c([1], 1)],
    hidden: [c([2], 0), c([3], 0), c([5], 10), c([6], 4), c([8], 92)],
    reread:
      "바늘이 n개이고 가로줄도 n개이므로, **가로줄마다 정확히 하나**씩 꽂아야 합니다. 그래서 '줄마다 어느 칸에 꽂을까'를 정하는 문제가 됩니다.",
    trace:
      "n = 4. 첫 줄의 0번 칸에 꽂으면 둘째 줄은 2번이나 3번만 가능합니다. 2번을 고르면 셋째 줄에 꽂을 곳이 없으므로 되돌아가 3번을 고릅니다. 이렇게 막히면 되돌아가며 끝까지 가 보면 두 가지 방법만 남습니다.",
    plan: "위 줄부터 한 줄씩 꽂아 내려가고, 꽂을 수 없으면 **되돌아가** 다른 칸을 시도합니다(백트래킹). '이 칸에 꽂아도 되는가'를 빨리 알기 위해 세로줄과 두 방향의 대각선이 쓰였는지를 배열에 적어 둡니다. 같은 `↘` 대각선의 칸은 `행 − 열`이 같고, 같은 `↙` 대각선의 칸은 `행 + 열`이 같습니다.",
    edges: [
      "되돌아올 때 표시를 반드시 지웁니다.",
      "`행 − 열`은 음수가 될 수 있으므로 `n − 1`을 더해 배열의 자리로 씁니다.",
    ],
    answer: `function solution(n) {
  // 세로줄, ↘ 대각선, ↙ 대각선에 바늘이 있는지 적어 둔다.
  const colUsed = new Array(n).fill(false);
  const downUsed = new Array(2 * n).fill(false); // 행 - 열 + (n - 1)이 같은 칸은 같은 ↘ 대각선
  const upUsed = new Array(2 * n).fill(false); // 행 + 열이 같은 칸은 같은 ↙ 대각선
  let ways = 0;
  // row번 줄에 바늘을 꽂는다. 앞 줄들은 이미 꽂혀 있다.
  const place = (row) => {
    // 모든 줄에 꽂았다. 방법 하나를 찾았다.
    if (row === n) {
      ways++;
      return;
    }
    for (let col = 0; col < n; col++) {
      const down = row - col + n - 1;
      const up = row + col;
      // 같은 세로줄이나 대각선에 이미 바늘이 있으면 꽂을 수 없다.
      if (colUsed[col] || downUsed[down] || upUsed[up]) continue;
      // 꽂고, 다음 줄로 내려간다.
      colUsed[col] = downUsed[down] = upUsed[up] = true;
      place(row + 1);
      // 되돌아왔으면 바늘을 뽑아 다른 칸을 시도할 수 있게 한다.
      colUsed[col] = downUsed[down] = upUsed[up] = false;
    }
  };
  place(0);
  return ways;
}`,
    reference: `function solution(n) {
  const full = (1 << n) - 1;
  const place = (cols, down, up) => {
    if (cols === full) return 1;
    let ways = 0;
    let open = full & ~(cols | down | up);
    while (open) {
      const bit = open & -open;
      open -= bit;
      ways += place(cols | bit, ((down | bit) << 1) & full, (up | bit) >> 1);
    }
    return ways;
  };
  return place(0, 0, 0);
}`,
    approach:
      "모든 경우를 만들어 보되, 안 되는 것이 분명해지는 순간 그 갈래를 버리는 백트래킹입니다. '선택 → 내려가기 → 선택 취소'의 세 박자가 뼈대입니다.",
    keyIdea: "가로줄마다 하나씩 꽂고, 세로줄·대각선 사용 여부를 배열로 O(1)에 확인합니다.",
    time: "O(n!)",
    space: "O(n)",
    note: "줄을 내려갈수록 꽂을 수 있는 칸이 줄어듭니다. 실제로는 n!보다 훨씬 적은 경우만 봅니다.",
    pitfalls: [
      "되돌아올 때 표시를 지우지 않아 방법을 찾지 못합니다.",
      "대각선을 한 방향만 확인합니다.",
    ],
  },
  {
    slug: "window-longest",
    title: "창 안에서 가장 긴 실",
    tags: ["덱", "슬라이딩 윈도우"],
    summary: "폭이 k인 창을 밀면서 창마다 최댓값을 구해 모두 더합니다.",
    story:
      "실이 한 줄로 걸려 있고, 폭이 `k`인 창틀을 왼쪽 끝에서 오른쪽 끝까지 한 칸씩 밉니다. 창틀이 멈출 때마다 **창 안에서 가장 긴 실**의 길이를 적습니다.\n\n적은 길이를 **모두 더한 값**을 돌려주세요.",
    inputs: [
      "`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 0 이상 10,000 이하)",
      "`k`: 창의 폭 (1 이상, 배열 길이 이하)",
    ],
    output: "창마다의 최댓값을 모두 더한 값",
    params: "lengths, k",
    fallback: "-1",
    examples: [c([[1, 3, 2, 5, 4], 2], 16), c([[4, 4, 4], 1], 12)],
    hidden: [
      c([[7], 1], 7),
      c([[1, 2, 3, 4], 4], 4),
      c([[5, 4, 3, 2, 1], 3], 12),
      c([[1, 5, 1, 5, 1], 2], 20),
      c([[2, 9, 3, 8, 4, 7], 3], 34),
      c([climb, 100], 199_985_149),
    ],
    reread:
      "창마다 최댓값을 처음부터 찾으면 창의 수 × k만큼 걸립니다. 창이 한 칸 움직일 때 **바뀌는 것은 양 끝 하나씩뿐**이라는 점을 살리고 싶습니다.",
    trace:
      "`[1, 3, 2, 5, 4]`, k = 2. 창은 (1,3), (3,2), (2,5), (5,4)이고 최댓값은 3, 3, 5, 5입니다. 합은 16입니다.",
    plan: "'앞으로 최댓값이 될 가능성이 있는 실'의 자리만 줄(덱)에 남깁니다. 새 실이 들어올 때 줄 뒤쪽의 **자기보다 짧거나 같은** 실은 다시는 최댓값이 될 수 없으므로 뺍니다(자기가 더 길고 더 오래 창에 남으므로). 그러면 줄은 늘 긴 것부터 놓이고, **줄 맨 앞이 지금 창의 최댓값**입니다. 맨 앞이 창 밖으로 나갔으면 뺍니다.",
    edges: [
      "줄에는 길이가 아니라 자리 번호를 넣습니다. 창 밖으로 나갔는지 알아야 하기 때문입니다.",
      "창이 다 채워진 뒤(`i >= k - 1`)부터 최댓값을 더합니다.",
    ],
    answer: `function solution(lengths, k) {
  // 최댓값 후보의 자리 번호를 담는 줄. 앞에서도 빼고 뒤에서도 뺀다(덱).
  // shift()는 느리므로 배열 하나와 "맨 앞 자리(head)"로 흉내 낸다.
  const deque = [];
  let head = 0;
  let total = 0;
  for (let i = 0; i < lengths.length; i++) {
    // 뒤에서부터, 새 실보다 짧거나 같은 후보를 뺀다. 그 실들은 다시는 최댓값이 될 수 없다.
    while (deque.length > head && lengths[deque[deque.length - 1]] <= lengths[i]) deque.pop();
    deque.push(i);
    // 맨 앞 후보가 창의 왼쪽 끝(i - k + 1)보다 앞에 있으면 창 밖이다.
    if (deque[head] <= i - k) head++;
    // 창이 다 채워졌으면 맨 앞 후보가 이 창의 최댓값이다.
    if (i >= k - 1) total += lengths[deque[head]];
  }
  return total;
}`,
    reference: `function solution(lengths, k) {
  let total = 0;
  for (let start = 0; start + k <= lengths.length; start++) {
    let longest = lengths[start];
    for (let i = start + 1; i < start + k; i++) if (lengths[i] > longest) longest = lengths[i];
    total += longest;
  }
  return total;
}`,
    approach:
      "창이 움직일 때마다 최댓값을 다시 구하지 않으려면, '쓸모없어진 후보'를 그때그때 버리는 단조 덱을 씁니다.",
    keyIdea:
      "뒤에 들어온 더 긴 실이 있으면, 앞의 짧은 실은 창에서 먼저 나가므로 영영 최댓값이 될 수 없습니다.",
    time: "O(n)",
    space: "O(k)",
    note: "자리마다 줄에 한 번 들어가고 많아야 한 번 나옵니다.",
    pitfalls: [
      "창마다 최댓값을 다시 찾아 O(n × k)가 됩니다.",
      "줄에 길이를 넣어 창 밖으로 나간 후보를 가려내지 못합니다.",
    ],
  },
  {
    slug: "two-dye-vats",
    title: "두 통에 나눠 염색하기",
    tags: ["그래프", "이분 그래프", "BFS"],
    summary: "함께 담으면 안 되는 짝을 피해 천을 두 통에 나눌 수 있는지 확인합니다.",
    story:
      "천 `n`장을 염색 통 **두 개**에 나눠 담습니다. 어떤 두 천은 색이 번져서 **같은 통에 담으면 안 됩니다**. 그런 짝의 목록이 주어집니다.\n\n모든 짝을 서로 다른 통에 담도록 나눌 수 있으면 `true`, 없으면 `false`를 돌려주세요.",
    inputs: [
      "`n`: 천의 수 (1 이상 100,000 이하)",
      "`pairs`: `[a, b]` 배열 (0개 이상 200,000개 이하, a ≠ b)",
    ],
    output: "나눌 수 있으면 `true`",
    params: "n, pairs",
    fallback: "null",
    examples: [
      c(
        [
          3,
          [
            [0, 1],
            [1, 2],
          ],
        ],
        true,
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
        false,
      ),
    ],
    hidden: [
      c([1, []], true),
      c(
        [
          4,
          [
            [0, 1],
            [2, 3],
          ],
        ],
        true,
      ),
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
          ],
        ],
        true,
      ),
      c(
        [
          5,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 0],
          ],
        ],
        false,
      ),
      c(
        [
          6,
          [
            [0, 1],
            [3, 4],
            [4, 5],
            [5, 3],
          ],
        ],
        false,
      ),
      c([20_000, evenRing], true),
    ],
    reread:
      "한 천의 통이 정해지면 그와 짝인 천의 통은 **저절로 반대쪽**으로 정해집니다. 그렇게 정해 나가다 모순이 생기는지 봅니다.",
    trace:
      "짝 `[0,1], [1,2], [2,0]`. 0번을 첫째 통에 담으면 1번은 둘째 통, 2번은 첫째 통이어야 합니다. 그런데 2번과 0번도 짝이라 같은 통에 있을 수 없습니다. 모순이므로 `false`입니다.",
    plan: "천을 점, 짝을 선으로 보면 '이웃한 점끼리 색이 다르게 두 색으로 칠할 수 있는가'(이분 그래프 판별)입니다. 아직 칠하지 않은 점에서 BFS를 시작해 이웃을 반대 색으로 칠해 나가고, 이미 칠한 이웃이 **같은 색**이면 실패입니다. 점들이 여러 덩어리로 나뉘어 있을 수 있으므로 모든 점에서 시작해 봅니다.",
    edges: [
      "덩어리가 여러 개일 수 있습니다. 0번에서만 시작하면 안 됩니다.",
      "홀수 길이의 고리가 있으면 나눌 수 없습니다.",
    ],
    answer: `function solution(n, pairs) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a, b] of pairs) {
    graph[a].push(b);
    graph[b].push(a);
  }
  // vat[v]: v번 천이 담긴 통(0 또는 1). -1은 아직 정하지 않았다는 뜻이다.
  const vat = new Array(n).fill(-1);
  // 덩어리가 여러 개일 수 있으므로 모든 천에서 시작해 본다.
  for (let start = 0; start < n; start++) {
    if (vat[start] !== -1) continue;
    // 새 덩어리의 첫 천은 0번 통에 담는다(어느 쪽이든 결과는 같다).
    vat[start] = 0;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const v = queue[head];
      for (const next of graph[v]) {
        if (vat[next] === -1) {
          // 짝인 천은 반대쪽 통에 담는다. 1 - 0 = 1, 1 - 1 = 0
          vat[next] = 1 - vat[v];
          queue.push(next);
        } else if (vat[next] === vat[v]) {
          // 이미 같은 통에 담겨 있다. 나눌 수 없다.
          return false;
        }
      }
    }
  }
  return true;
}`,
    reference: `function solution(n, pairs) {
  const parent = Array.from({ length: 2 * n }, (_, v) => v);
  const find = (v) => {
    while (parent[v] !== v) {
      parent[v] = parent[parent[v]];
      v = parent[v];
    }
    return v;
  };
  for (const [a, b] of pairs) {
    parent[find(a)] = find(b + n);
    parent[find(a + n)] = find(b);
    if (find(a) === find(a + n)) return false;
  }
  return true;
}`,
    approach:
      "'두 무리로 나누되 특정 짝은 갈라놓기'는 이분 그래프 판별입니다. 탐색하며 번갈아 색을 칠하다 충돌이 나는지 봅니다.",
    keyIdea:
      "한 점의 색이 정해지면 이웃의 색은 선택의 여지가 없습니다. 충돌이 없으면 가능, 있으면 불가능입니다.",
    time: "O(V + E)",
    space: "O(V + E)",
    note: "점과 선을 한 번씩 봅니다.",
    pitfalls: [
      "0번 천이 든 덩어리만 확인합니다.",
      "방문 여부만 적고 색을 적지 않아 충돌을 알아채지 못합니다.",
    ],
  },
  {
    slug: "thread-network",
    title: "가장 짧은 실로 공방 잇기",
    tags: ["그래프", "최소 신장 트리", "유니온 파인드"],
    summary: "모든 공방을 잇는 데 필요한 실의 가장 짧은 총길이를 구합니다.",
    story:
      "공방 `n`곳을 실 전화로 잇습니다. 이을 수 있는 두 공방과 그때 필요한 실의 길이가 후보로 주어집니다. 직접 이어지지 않아도 다른 공방을 거쳐 닿으면 통화할 수 있습니다.\n\n**모든 공방이 서로 통화할 수 있게** 잇는 데 필요한 실의 가장 짧은 총길이를 돌려주세요. 모두 이을 수 없으면 `-1`을 돌려줍니다.",
    inputs: [
      "`n`: 공방 수 (1 이상 2,000 이하)",
      "`lines`: `[a, b, 길이]` 배열 (0개 이상 20,000개 이하, 길이는 1 이상 10,000 이하)",
    ],
    output: "가장 짧은 총길이. 모두 이을 수 없으면 -1",
    params: "n, lines",
    fallback: "-2",
    examples: [
      c(
        [
          3,
          [
            [0, 1, 1],
            [1, 2, 2],
            [0, 2, 3],
          ],
        ],
        3,
      ),
      c([3, [[0, 1, 5]]], -1),
    ],
    hidden: [
      c([1, []], 0),
      c(
        [
          2,
          [
            [0, 1, 7],
            [0, 1, 3],
          ],
        ],
        3,
      ),
      c(
        [
          4,
          [
            [0, 1, 1],
            [1, 2, 1],
            [2, 3, 1],
            [3, 0, 1],
            [0, 2, 1],
          ],
        ],
        3,
      ),
      c(
        [
          4,
          [
            [0, 1, 4],
            [0, 2, 3],
            [1, 2, 1],
            [1, 3, 2],
            [2, 3, 5],
          ],
        ],
        6,
      ),
      c(
        [
          5,
          [
            [0, 1, 10],
            [1, 2, 10],
            [2, 3, 10],
            [3, 4, 10],
            [0, 4, 1],
          ],
        ],
        31,
      ),
      c([1_000, lineThreads], 1_998),
    ],
    reread:
      "공방 n곳을 고리 없이 모두 이으려면 줄이 정확히 n − 1개 필요합니다. 그 n − 1개를 **가장 싸게** 고르는 문제입니다.",
    trace:
      "예시 1. 짧은 줄부터 봅니다. 길이 1(0–1)을 잇고, 길이 2(1–2)를 잇습니다. 길이 3(0–2)은 이미 닿는 두 곳을 잇는 것이라 필요 없습니다. 합은 3입니다.",
    plan: "**크루스칼 알고리즘**: 줄을 짧은 순서로 정렬하고, 아직 서로 닿지 않는 두 공방을 잇는 줄만 고릅니다. '이미 닿는가'는 유니온 파인드로 확인합니다. 고른 줄이 n − 1개가 되면 끝입니다.",
    edges: [
      "줄을 다 보고도 n − 1개를 고르지 못했다면 모두 이을 수 없습니다.",
      "공방이 한 곳이면 줄이 필요 없으므로 0입니다.",
    ],
    answer: `function solution(n, lines) {
  // 짧은 줄부터 보도록 정렬한다. 원래 배열은 건드리지 않는다.
  const sorted = [...lines].sort((x, y) => x[2] - y[2]);
  // 유니온 파인드: parent[v]가 자기 자신이면 그 묶음의 대표다.
  const parent = Array.from({ length: n }, (_, v) => v);
  const find = (v) => {
    while (parent[v] !== v) {
      // 한 칸 건너뛰어 가리키게 해서 다음 번 탐색을 줄인다(경로 절반 줄이기).
      parent[v] = parent[parent[v]];
      v = parent[v];
    }
    return v;
  };
  let total = 0;
  // 지금까지 고른 줄의 수
  let used = 0;
  for (const [a, b, length] of sorted) {
    const rootA = find(a);
    const rootB = find(b);
    // 이미 닿는 두 곳이면 이 줄은 고리를 만들 뿐이다.
    if (rootA === rootB) continue;
    parent[rootA] = rootB;
    total += length;
    used++;
    // n - 1개를 골랐으면 모두 이어졌다.
    if (used === n - 1) break;
  }
  return used === n - 1 ? total : -1;
}`,
    reference: `function solution(n, lines) {
  const cost = Array.from({ length: n }, () => new Array(n).fill(Infinity));
  for (const [a, b, length] of lines) {
    cost[a][b] = Math.min(cost[a][b], length);
    cost[b][a] = Math.min(cost[b][a], length);
  }
  const near = new Array(n).fill(Infinity);
  const inTree = new Array(n).fill(false);
  near[0] = 0;
  let total = 0;
  for (let round = 0; round < n; round++) {
    let v = -1;
    for (let i = 0; i < n; i++) if (!inTree[i] && (v === -1 || near[i] < near[v])) v = i;
    if (near[v] === Infinity) return -1;
    inTree[v] = true;
    total += near[v];
    for (let w = 0; w < n; w++) if (!inTree[w] && cost[v][w] < near[w]) near[w] = cost[v][w];
  }
  return total;
}`,
    approach:
      "모든 점을 가장 싸게 잇는 최소 신장 트리 문제입니다. '가장 짧은 줄부터, 고리를 만들지 않는 것만' 고르는 탐욕법이 최적임이 알려져 있습니다.",
    keyIdea: "정렬 + 유니온 파인드. 서로 다른 묶음을 잇는 줄만 고릅니다.",
    time: "O(E log E)",
    space: "O(V + E)",
    note: "정렬이 E log E이고, 유니온 파인드 연산은 거의 상수입니다.",
    pitfalls: [
      "이미 닿는 두 곳을 또 이어 고리를 만듭니다.",
      "모두 이어졌는지(줄 n − 1개) 확인하지 않고 합을 돌려줍니다.",
    ],
  },
  {
    slug: "mirror-cuts",
    title: "리본을 거울 조각으로 자르기",
    tags: ["동적 계획법", "문자열"],
    summary: "문자열을 모두 팰린드롬인 조각으로 나눌 때 필요한 가장 적은 가위질 횟수를 구합니다.",
    story:
      "글자가 수놓인 리본을 잘라, 조각마다 **앞에서 읽으나 뒤에서 읽으나 같게** 만들려고 합니다. 가위질을 되도록 적게 하고 싶습니다.\n\n필요한 가장 적은 가위질 횟수를 돌려주세요. 리본 전체가 이미 거울 모양이면 0입니다.",
    inputs: ["`ribbon`: 영문 소문자로 된 문자열 (길이 1 이상 1,000 이하)"],
    output: "가장 적은 가위질 횟수",
    params: "ribbon",
    fallback: "-1",
    examples: [c(["noonabc"], 3), c(["level"], 0)],
    hidden: [
      c(["a"], 0),
      c(["ab"], 1),
      c(["aaaa"], 0),
      c(["abcba"], 0),
      c(["abac"], 1),
      c(["racecarx"], 1),
      c(["abcd"], 3),
      c(["a".repeat(1000)], 0),
      c(["ab".repeat(500)], 1),
    ],
    reread:
      "조각의 수가 아니라 **가위질의 수**입니다. 조각이 k개면 가위질은 k − 1번입니다. 글자 하나는 그 자체로 거울 조각입니다.",
    trace:
      "`noonabc`. `noon`은 거울 조각이고, 남은 `a`, `b`, `c`는 한 글자씩 잘라야 합니다. `noon | a | b | c`로 가위질 3번입니다.",
    plan: "`cuts[i]`를 '앞 i글자를 거울 조각으로 나누는 최소 가위질'로 둡니다. 가운데를 하나 정하고 양쪽으로 넓혀 가면 그 가운데를 가진 모든 거울 조각을 차례로 얻을 수 있습니다. 조각 `[left, right]`를 찾을 때마다 `cuts[right + 1] = min(cuts[right + 1], cuts[left] + 1)`로 고칩니다. 가운데는 글자 위(홀수 길이)와 글자 사이(짝수 길이) 두 종류가 있습니다.",
    edges: [
      "`cuts[0] = −1`로 두면 '처음부터 끝까지 한 조각'일 때 0이 됩니다.",
      "짝수 길이의 거울 조각(`noon`)을 빠뜨리지 않습니다.",
    ],
    answer: `function solution(ribbon) {
  const n = ribbon.length;
  // cuts[i]: 앞 i글자를 거울 조각으로 나누는 가장 적은 가위질 횟수
  // 가장 나쁜 경우는 한 글자씩 자르는 것이므로 i - 1에서 시작한다. cuts[0]은 -1이다.
  const cuts = Array.from({ length: n + 1 }, (_, i) => i - 1);
  for (let center = 0; center < n; center++) {
    // width 0은 글자 위가 가운데(홀수 길이), width 1은 글자 사이가 가운데(짝수 길이)
    for (let width = 0; width <= 1; width++) {
      let left = center;
      let right = center + width;
      // 양 끝 글자가 같은 동안 바깥으로 넓힌다. 넓힐 때마다 [left, right]는 거울 조각이다.
      while (left >= 0 && right < n && ribbon[left] === ribbon[right]) {
        // 앞 left글자를 나눈 뒤 이 조각을 하나 더 붙인다.
        if (cuts[left] + 1 < cuts[right + 1]) cuts[right + 1] = cuts[left] + 1;
        left--;
        right++;
      }
    }
  }
  return cuts[n];
}`,
    reference: `function solution(ribbon) {
  const n = ribbon.length;
  const mirror = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let left = n - 1; left >= 0; left--) {
    for (let right = left; right < n; right++) {
      mirror[left][right] =
        ribbon[left] === ribbon[right] && (right - left < 2 || mirror[left + 1][right - 1]);
    }
  }
  const cuts = new Array(n).fill(0);
  for (let end = 0; end < n; end++) {
    cuts[end] = mirror[0][end] ? 0 : end;
    for (let start = 1; start <= end; start++) {
      if (mirror[start][end]) cuts[end] = Math.min(cuts[end], cuts[start - 1] + 1);
    }
  }
  return cuts[n - 1];
}`,
    approach:
      "'마지막 조각이 어디서 시작하는가'로 나누는 1차원 동적 계획법입니다. 거울 조각인지 확인하는 일을 가운데에서 넓혀 가는 방법으로 함께 처리합니다.",
    keyIdea:
      "거울 조각 `[left, right]`를 찾을 때마다 `cuts[right + 1]`을 `cuts[left] + 1`로 줄여 봅니다.",
    time: "O(n^2)",
    space: "O(n)",
    note: "가운데 2n개에서 저마다 많아야 n번 넓힙니다.",
    pitfalls: [
      "조각의 수를 돌려줍니다(가위질은 조각 수 − 1).",
      "긴 거울 조각부터 떼어 내는 탐욕법을 씁니다.",
    ],
  },
  {
    slug: "label-split",
    title: "이름표 끊어 읽기",
    tags: ["동적 계획법", "문자열"],
    summary: "띄어쓰기 없는 글을 사전의 낱말로 끊어 읽는 방법의 수를 셉니다.",
    story:
      "띄어쓰기 없이 이어 적은 이름표가 있습니다. 사전에 있는 낱말만 써서 이 글을 **끝까지 끊어 읽는 방법**이 몇 가지인지 궁금합니다. 같은 낱말을 여러 번 써도 됩니다.\n\n방법의 수를 1,000,000,007로 나눈 나머지를 돌려주세요.",
    inputs: [
      "`text`: 영문 소문자로 된 문자열 (길이 1 이상 1,000 이하)",
      "`words`: 서로 다른 낱말 배열 (1개 이상 1,000개 이하, 길이 1 이상 20 이하)",
    ],
    output: "끊어 읽는 방법의 수를 1,000,000,007로 나눈 나머지",
    params: "text, words",
    fallback: "-1",
    examples: [c(["silkloom", ["silk", "loom"]], 1), c(["aaa", ["a", "aa"]], 3)],
    hidden: [
      c(["abc", ["ab"]], 0),
      c(["a", ["a"]], 1),
      c(["abab", ["a", "b", "ab"]], 4),
      c(["knotknot", ["knot", "kn", "ot"]], 4),
      c(["x", ["y"]], 0),
      c(["a".repeat(1000), ["a"]], 1),
    ],
    reread:
      "`aaa`를 `a`, `aa`로 끊는 방법은 `a|a|a`, `a|aa`, `aa|a` 세 가지입니다. 끊는 자리가 다르면 다른 방법입니다.",
    trace:
      "`abab`, 낱말 `a`, `b`, `ab`. 앞 0글자: 1가지. 앞 1글자(`a`): 1가지. 앞 2글자: `b`로 끝나면 1, `ab`로 끝나면 1, 합쳐 2가지. 앞 3글자: `a`로 끝나 2가지. 앞 4글자: `b`로 끝나면 2, `ab`로 끝나면 2, 합쳐 4가지입니다.",
    plan: "`ways[i]`를 '앞 i글자를 끊어 읽는 방법의 수'로 둡니다. 마지막 낱말의 길이를 `len`이라 하면, 그 낱말이 사전에 있을 때 `ways[i] += ways[i − len]`입니다. 낱말을 Set에 담아 두고, 낱말 길이가 20 이하이므로 `len`을 1부터 20까지만 보면 됩니다.",
    edges: ["`ways[0] = 1`(빈 글을 읽는 한 가지)에서 시작합니다.", "끊을 수 없으면 0입니다."],
    answer: `function solution(text, words) {
  const MOD = 1_000_000_007;
  // 낱말을 Set에 담아 "사전에 있는가"를 바로 확인한다.
  const dictionary = new Set(words);
  // 가장 긴 낱말의 길이. 이보다 긴 조각은 볼 필요가 없다.
  let longest = 0;
  for (const word of words) longest = Math.max(longest, word.length);
  // ways[i]: 앞 i글자를 끊어 읽는 방법의 수
  const ways = new Array(text.length + 1).fill(0);
  ways[0] = 1;
  for (let end = 1; end <= text.length; end++) {
    // 마지막 낱말의 길이를 1부터 늘려 가며 시도한다.
    for (let len = 1; len <= longest && len <= end; len++) {
      // 그 앞부분을 읽는 방법이 없다면 볼 필요가 없다.
      if (ways[end - len] === 0) continue;
      // slice(시작, 끝)으로 마지막 len글자를 잘라 사전에 있는지 본다.
      if (dictionary.has(text.slice(end - len, end))) {
        ways[end] = (ways[end] + ways[end - len]) % MOD;
      }
    }
  }
  return ways[text.length];
}`,
    reference: `function solution(text, words) {
  const MOD = 1000000007;
  const ways = new Array(text.length + 1).fill(0);
  ways[text.length] = 1;
  for (let start = text.length - 1; start >= 0; start--) {
    for (const word of words) {
      if (text.startsWith(word, start)) ways[start] = (ways[start] + ways[start + word.length]) % MOD;
    }
  }
  return ways[0];
}`,
    approach:
      "'마지막 조각이 무엇인가'로 경우를 나누는 1차원 동적 계획법입니다. 계단 오르기 문제에서 걸음 폭이 낱말로 바뀐 것과 같습니다.",
    keyIdea: "`ways[i] += ways[i − len]`(마지막 `len`글자가 사전에 있을 때).",
    time: "O(n × L^2)",
    space: "O(n + W)",
    note: "L은 가장 긴 낱말의 길이(20 이하), W는 낱말의 글자 수 합입니다. 자리마다 길이 L가지를 시도하고 조각을 잘라 비교합니다.",
    pitfalls: [
      "끊을 수 있는지(참·거짓)만 구하고 방법의 수를 세지 않습니다.",
      "재귀로 모든 경우를 만들어 `aaaa…`에서 시간 초과가 납니다.",
    ],
  },
  {
    slug: "cloth-weight",
    title: "천 구역의 무게",
    tags: ["누적 합", "2차원 배열"],
    summary: "격자에서 직사각형 구역의 합을 2차원 누적 합으로 빠르게 답합니다.",
    story:
      "두꺼운 양탄자의 칸마다 무게가 적혀 있습니다. 직사각형으로 잘라 낼 구역을 여러 번 바꿔 가며 무게를 물어봅니다.\n\n질문 `[r1, c1, r2, c2]`마다 `r1`행 `c1`열부터 `r2`행 `c2`열까지(양 끝 포함)의 무게 합을 구해, 질문 순서대로 담은 배열을 돌려주세요.",
    inputs: [
      "`cloth`: 정수 2차원 배열 (행·열 1 이상 300 이하, 각 값은 0 이상 1,000 이하)",
      "`queries`: `[r1, c1, r2, c2]` 배열 (0개 이상 50개 이하, r1 ≤ r2, c1 ≤ c2)",
    ],
    output: "질문마다의 구역 합 배열",
    params: "cloth, queries",
    fallback: "[-1]",
    examples: [
      c(
        [
          [
            [1, 2],
            [3, 4],
          ],
          [
            [0, 0, 1, 1],
            [0, 1, 0, 1],
          ],
        ],
        [10, 2],
      ),
      c([[[5]], [[0, 0, 0, 0]]], [5]),
    ],
    hidden: [
      c(
        [
          [
            [1, 1, 1],
            [1, 1, 1],
          ],
          [
            [0, 0, 1, 2],
            [1, 1, 1, 2],
            [0, 2, 1, 2],
          ],
        ],
        [6, 2, 2],
      ),
      c(
        [
          [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ],
          [
            [1, 1, 2, 2],
            [0, 0, 2, 0],
            [2, 0, 2, 2],
          ],
        ],
        [28, 12, 24],
      ),
      c([[[0]], []], []),
      c(
        [
          [
            [2, 4],
            [6, 8],
          ],
          [
            [1, 0, 1, 1],
            [0, 0, 0, 1],
            [0, 1, 1, 1],
          ],
        ],
        [14, 6, 12],
      ),
      c(
        [
          flatCloth,
          [
            [0, 0, 99, 99],
            [10, 10, 19, 19],
          ],
        ],
        [10_000, 100],
      ),
    ],
    reread:
      "1차원 누적 합을 2차원으로 넓힌 문제입니다. `prefix[r][c]`를 '맨 위 왼쪽부터 r행 c열 **바로 앞**까지의 합'으로 둡니다.",
    trace:
      "`[[1, 2], [3, 4]]`에서 (0,1)부터 (0,1)까지는 2 하나입니다. 전체 `prefix[1][2] = 3`에서 왼쪽 부분 `prefix[1][1] = 1`을 빼면 2가 남습니다.",
    plan: "큰 직사각형에서 위쪽과 왼쪽을 빼면, 왼쪽 위 모서리 부분이 **두 번** 빠집니다. 그래서 한 번 다시 더합니다. `합 = P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]`. 누적 합을 만들 때도 같은 원리로 `P[r+1][c+1] = 값 + P[r][c+1] + P[r+1][c] − P[r][c]`입니다.",
    edges: [
      "누적 합 표는 행·열이 하나씩 더 큽니다(맨 위 줄과 맨 왼쪽 줄은 0).",
      "두 번 뺀 모서리를 다시 더하는 것을 잊지 않습니다.",
    ],
    answer: `function solution(cloth, queries) {
  const rows = cloth.length;
  const cols = cloth[0].length;
  // prefix[r][c]: 0행 ~ r-1행, 0열 ~ c-1열의 합. 0번 행과 0번 열은 모두 0이다.
  const prefix = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // 위쪽 합 + 왼쪽 합 - 두 번 더해진 왼쪽 위 + 이 칸의 값
      prefix[r + 1][c + 1] = prefix[r][c + 1] + prefix[r + 1][c] - prefix[r][c] + cloth[r][c];
    }
  }
  return queries.map(
    ([r1, c1, r2, c2]) =>
      // 큰 직사각형 - 위쪽 - 왼쪽 + 두 번 빠진 왼쪽 위 모서리
      prefix[r2 + 1][c2 + 1] - prefix[r1][c2 + 1] - prefix[r2 + 1][c1] + prefix[r1][c1],
  );
}`,
    reference: `function solution(cloth, queries) {
  return queries.map(([r1, c1, r2, c2]) => {
    let sum = 0;
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) sum += cloth[r][c];
    return sum;
  });
}`,
    approach:
      "2차원 구간 합을 여러 번 물으면 2차원 누적 합을 씁니다. 겹쳐서 더하거나 뺀 부분을 바로잡는 '포함·배제'가 요점입니다.",
    keyIdea: "전체 − 위 − 왼쪽 + 왼쪽 위. 두 번 뺀 것을 한 번 되돌립니다.",
    time: "O(R × C + q)",
    space: "O(R × C)",
    note: "표를 한 번 만들고, 질문마다 네 칸만 읽습니다.",
    pitfalls: [
      "왼쪽 위 모서리를 다시 더하지 않습니다.",
      "표를 원래 크기로 만들어 0행·0열에서 `[-1]`을 읽습니다.",
    ],
  },
  {
    slug: "running-median",
    title: "흘러가는 길이의 중앙값",
    tags: ["힙", "우선순위 큐"],
    summary: "값이 하나씩 들어올 때마다 중앙값을 구해 모두 더합니다.",
    story:
      "방적기에서 실이 한 가닥씩 나옵니다. 한 가닥이 나올 때마다 **지금까지 나온 실의 길이 중앙값**을 적습니다. 가닥 수가 짝수이면 가운데 두 값 가운데 **작은 쪽**을 중앙값으로 봅니다.\n\n적은 중앙값을 **모두 더한 값**을 돌려주세요.",
    inputs: ["`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 1,000,000 이하)"],
    output: "실이 나올 때마다의 중앙값을 모두 더한 값",
    params: "lengths",
    fallback: "-1",
    examples: [c([[3, 1, 2]], 6), c([[5]], 5)],
    hidden: [
      c([[1, 2, 3, 4]], 6),
      c([[4, 3, 2, 1]], 12),
      c([[2, 2, 2]], 6),
      c([[10, 1, 10, 1]], 22),
      c([[1, 5, 2, 4, 3]], 9),
      c([counting], 100_010_000),
    ],
    reread:
      "실이 나올 때마다 정렬하면 너무 느립니다. 중앙값만 빨리 알면 되므로, 값을 **작은 절반과 큰 절반**으로 나누어 들고 있으면 됩니다.",
    trace:
      "`[3, 1, 2]`. 3이 나오면 중앙값 3. 1이 나오면 `[1, 3]`의 작은 쪽 1. 2가 나오면 `[1, 2, 3]`의 가운데 2. 합은 6입니다.",
    plan: "작은 절반은 **최대 힙**에, 큰 절반은 **최소 힙**에 담습니다. 작은 절반의 개수를 큰 절반과 같거나 하나 많게 유지하면, 작은 절반의 맨 위(가장 큰 값)가 곧 중앙값입니다. 새 값은 먼저 작은 절반에 넣고, 그 가운데 가장 큰 값을 큰 절반으로 넘긴 뒤, 개수가 어긋나면 다시 하나를 돌려받습니다.",
    edges: [
      "짝수 개일 때는 작은 쪽이 중앙값입니다(작은 절반의 맨 위).",
      "두 힙의 개수 차이는 0 또는 1이어야 합니다.",
    ],
    answer: `function solution(lengths) {
  // 비교 함수를 받는 힙을 만든다. before(a, b)가 참이면 a가 b보다 위에 온다.
  const makeHeap = (before) => {
    const items = [];
    return {
      size: () => items.length,
      top: () => items[0],
      push(value) {
        items.push(value);
        let i = items.length - 1;
        // 부모보다 앞서면 위로 올린다.
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (!before(items[i], items[parent])) break;
          [items[i], items[parent]] = [items[parent], items[i]];
          i = parent;
        }
      },
      pop() {
        const first = items[0];
        const last = items.pop();
        if (items.length > 0) {
          // 마지막 것을 맨 위에 올리고 자식보다 뒤서면 아래로 내린다.
          items[0] = last;
          let i = 0;
          while (true) {
            let pick = i;
            const left = 2 * i + 1;
            const right = 2 * i + 2;
            if (left < items.length && before(items[left], items[pick])) pick = left;
            if (right < items.length && before(items[right], items[pick])) pick = right;
            if (pick === i) break;
            [items[i], items[pick]] = [items[pick], items[i]];
            i = pick;
          }
        }
        return first;
      },
    };
  };
  // 작은 절반: 가장 큰 값이 맨 위(최대 힙). 큰 절반: 가장 작은 값이 맨 위(최소 힙).
  const small = makeHeap((a, b) => a > b);
  const large = makeHeap((a, b) => a < b);
  let total = 0;
  for (const length of lengths) {
    // 먼저 작은 절반에 넣고, 그 가운데 가장 큰 값을 큰 절반으로 넘긴다.
    // 이렇게 하면 "작은 절반의 모든 값 <= 큰 절반의 모든 값"이 늘 지켜진다.
    small.push(length);
    large.push(small.pop());
    // 작은 절반이 큰 절반보다 적어지면 하나를 돌려받는다.
    if (large.size() > small.size()) small.push(large.pop());
    // 작은 절반의 맨 위가 중앙값이다(짝수 개일 때는 가운데 두 값 중 작은 쪽).
    total += small.top();
  }
  return total;
}`,
    reference: `function solution(lengths) {
  const sorted = [];
  let total = 0;
  for (const length of lengths) {
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (sorted[mid] < length) low = mid + 1;
      else high = mid;
    }
    sorted.splice(low, 0, length);
    total += sorted[(sorted.length - 1) >> 1];
  }
  return total;
}`,
    approach:
      "가운데 값만 계속 알아야 할 때는 힙 두 개로 데이터를 절반씩 나눠 듭니다. 넣을 때마다 log n이면 균형을 되찾습니다.",
    keyIdea: "최대 힙(작은 절반)과 최소 힙(큰 절반). 작은 절반의 맨 위가 중앙값입니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "값마다 힙에 넣고 빼는 일을 많아야 세 번 합니다.",
    pitfalls: [
      "값이 들어올 때마다 정렬해 O(n² log n)이 됩니다.",
      "새 값을 한쪽 힙에만 넣어 '작은 절반 ≤ 큰 절반'이 깨집니다.",
    ],
  },
  {
    slug: "pass-around",
    title: "돌고 도는 실패 전달",
    tags: ["그래프", "순환 찾기"],
    summary:
      "정해진 다음 사람에게 넘기기를 되풀이할 때 고리에 들어가기까지의 걸음과 고리의 길이를 구합니다.",
    story:
      "작업자마다 실패를 넘겨줄 **다음 사람이 한 명씩** 정해져 있습니다. 0번 작업자에게서 시작해 실패를 계속 넘깁니다. 사람 수가 유한하므로 언젠가는 같은 사람들 사이를 맴돌게 됩니다.\n\n맴도는 고리에 **처음 들어가기까지 넘긴 횟수**와 **고리에 속한 사람 수**를 `[횟수, 사람 수]`로 돌려주세요.",
    inputs: [
      "`next`: 작업자마다 다음 사람의 번호 배열 (길이 1 이상 100,000 이하, 각 값은 0 이상 길이 미만)",
    ],
    output: "`[고리에 들어가기까지의 횟수, 고리의 길이]`",
    params: "next",
    fallback: "[]",
    examples: [c([[1, 2, 0]], [0, 3]), c([[1, 2, 1]], [1, 2])],
    hidden: [
      c([[0]], [0, 1]),
      c([[1, 1]], [1, 1]),
      c([[1, 2, 3, 4, 2]], [2, 3]),
      c([[3, 0, 1, 3]], [1, 1]),
      c([[2, 0, 1, 0]], [0, 3]),
      c([tailAndLoop], [10_000, 10_000]),
    ],
    reread:
      "0번에서 출발한 길은 '꼬리'를 지나 '고리'로 들어갑니다. 꼬리의 길이와 고리의 길이를 따로 구합니다. 0번이 고리 안에 있으면 꼬리는 0입니다.",
    trace:
      "`[1, 2, 3, 4, 2]`. 0 → 1 → 2 → 3 → 4 → 2 → …. 2번에 다시 왔습니다. 2번에 처음 닿은 것은 2번째 넘김 뒤, 다시 닿은 것은 5번째 넘김 뒤입니다. 꼬리는 2, 고리는 5 − 2 = 3입니다.",
    plan: "사람마다 **몇 번째 넘김에 처음 닿았는지**를 적어 둡니다. 이미 적힌 사람에게 다시 닿는 순간, 그 사람이 고리의 입구입니다. 적혀 있던 값이 꼬리의 길이이고, 지금 횟수에서 그 값을 뺀 것이 고리의 길이입니다.",
    edges: [
      "자기 자신에게 넘기는 사람(`[0]`)은 길이 1의 고리입니다.",
      "0번에서 닿지 않는 사람은 답과 상관없습니다.",
    ],
    answer: `function solution(next) {
  // firstStep[v]: v번에게 처음 닿았을 때까지 넘긴 횟수. -1은 아직 닿지 않았다는 뜻이다.
  const firstStep = new Array(next.length).fill(-1);
  // 지금 실패를 든 사람과 지금까지 넘긴 횟수
  let holder = 0;
  let step = 0;
  // 처음 보는 사람인 동안 기록하고 다음 사람에게 넘긴다.
  while (firstStep[holder] === -1) {
    firstStep[holder] = step;
    holder = next[holder];
    step++;
  }
  // 반복문을 나왔다면 holder는 전에 닿았던 사람, 곧 고리의 입구다.
  const tail = firstStep[holder];
  // 입구에 처음 닿은 뒤 다시 닿기까지 넘긴 횟수가 고리의 길이다.
  return [tail, step - tail];
}`,
    reference: `function solution(next) {
  let slow = next[0];
  let fast = next[next[0]];
  while (slow !== fast) {
    slow = next[slow];
    fast = next[next[fast]];
  }
  let tail = 0;
  slow = 0;
  while (slow !== fast) {
    slow = next[slow];
    fast = next[fast];
    tail++;
  }
  let loop = 1;
  for (let at = next[slow]; at !== slow; at = next[at]) loop++;
  return [tail, loop];
}`,
    approach:
      "모든 점에서 나가는 길이 하나뿐인 그래프(함수형 그래프)는 반드시 '꼬리 + 고리' 모양입니다. 처음 닿은 때를 적어 두면 두 길이를 한 번에 구할 수 있습니다.",
    keyIdea: "다시 닿은 사람이 고리의 입구입니다. 처음 닿은 때가 꼬리, 그 차이가 고리입니다.",
    time: "O(n)",
    space: "O(n)",
    note: "사람마다 많아야 한 번 기록합니다. 메모리를 O(1)로 줄이려면 '토끼와 거북이' 방법을 씁니다.",
    pitfalls: [
      "0번이 반드시 고리 안에 있다고 가정합니다.",
      "방문 여부만 적고 닿은 때를 적지 않아 길이를 구하지 못합니다.",
    ],
  },
  {
    slug: "all-routes",
    title: "모든 공방 사이의 가장 빠른 길",
    tags: ["그래프", "플로이드 워셜"],
    summary: "모든 공방 쌍 사이의 최단 시간을 구해 합과 닿지 않는 쌍의 수를 돌려줍니다.",
    story:
      "공방 `n`곳 사이에 **한쪽으로만** 다닐 수 있는 길이 있고, 길마다 걸리는 시간이 다릅니다. 배달 계획을 세우려고 모든 공방 쌍 사이의 가장 빠른 시간을 미리 구해 두려고 합니다.\n\n서로 다른 두 공방 `(출발, 도착)`의 모든 순서쌍에 대해, **갈 수 있는 쌍의 최단 시간 합**과 **갈 수 없는 쌍의 수**를 `[합, 수]`로 돌려주세요.",
    inputs: [
      "`n`: 공방 수 (1 이상 100 이하)",
      "`roads`: `[출발, 도착, 분]` 배열 (0개 이상 10,000개 이하, 분은 1 이상 1,000 이하)",
    ],
    output: "`[갈 수 있는 쌍의 최단 시간 합, 갈 수 없는 쌍의 수]`",
    params: "n, roads",
    fallback: "[]",
    examples: [
      c(
        [
          3,
          [
            [0, 1, 1],
            [1, 2, 2],
          ],
        ],
        [6, 3],
      ),
      c(
        [
          2,
          [
            [0, 1, 5],
            [1, 0, 5],
          ],
        ],
        [10, 0],
      ),
    ],
    hidden: [
      c([1, []], [0, 0]),
      c([3, []], [0, 6]),
      c(
        [
          3,
          [
            [0, 1, 4],
            [0, 1, 2],
            [1, 2, 1],
            [0, 2, 10],
            [2, 0, 1],
          ],
        ],
        [12, 0],
      ),
      c(
        [
          4,
          [
            [0, 1, 1],
            [1, 0, 1],
            [2, 3, 1],
          ],
        ],
        [3, 9],
      ),
      c(
        [
          4,
          [
            [0, 1, 1],
            [1, 2, 1],
            [2, 3, 1],
            [3, 0, 1],
          ],
        ],
        [24, 0],
      ),
    ],
    reread:
      "한 곳에서 출발하는 최단 시간이 아니라 **모든 쌍**입니다. 길은 한쪽으로만 다닐 수 있으므로 (0, 1)과 (1, 0)은 다른 쌍입니다.",
    trace:
      "예시 1. 0 → 1은 1분, 1 → 2는 2분, 0 → 2는 1번을 거쳐 3분입니다. 합은 6입니다. 1 → 0, 2 → 0, 2 → 1은 갈 수 없으므로 3쌍입니다.",
    plan: "**플로이드–워셜**은 '거쳐 갈 수 있는 공방을 하나씩 늘려 가며' 모든 쌍의 최단 시간을 고칩니다. k번 공방을 거쳐도 된다고 할 때, `dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j])`입니다. **k를 가장 바깥 반복문**에 두는 것이 요점입니다.",
    edges: [
      "같은 두 공방 사이에 길이 여러 개면 가장 짧은 것만 씁니다.",
      "갈 수 없는 쌍은 `Infinity`로 남습니다. 합에 더하지 않습니다.",
    ],
    answer: `function solution(n, roads) {
  // dist[i][j]: i에서 j로 가는 가장 짧은 시간. 처음에는 모르므로 Infinity로 둔다.
  const dist = Array.from({ length: n }, () => new Array(n).fill(Infinity));
  // 자기 자신에게 가는 시간은 0이다.
  for (let i = 0; i < n; i++) dist[i][i] = 0;
  // 길이 여러 개면 가장 짧은 것만 남긴다.
  for (const [from, to, minutes] of roads) {
    if (minutes < dist[from][to]) dist[from][to] = minutes;
  }
  // k: 거쳐 가도 되는 공방. 반드시 가장 바깥 반복문이어야 한다.
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      // i에서 k로 갈 수 없으면 k를 거쳐 갈 수도 없다. 안쪽 반복문을 건너뛴다.
      if (dist[i][k] === Infinity) continue;
      for (let j = 0; j < n; j++) {
        // k를 거쳐 가는 길이 더 짧으면 고친다.
        const through = dist[i][k] + dist[k][j];
        if (through < dist[i][j]) dist[i][j] = through;
      }
    }
  }
  let sum = 0;
  let unreachable = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) continue; // 서로 다른 두 공방만 센다.
      if (dist[i][j] === Infinity) unreachable++;
      else sum += dist[i][j];
    }
  }
  return [sum, unreachable];
}`,
    reference: `function solution(n, roads) {
  let sum = 0;
  let unreachable = 0;
  for (let start = 0; start < n; start++) {
    const dist = new Array(n).fill(Infinity);
    dist[start] = 0;
    for (let round = 0; round < n; round++) {
      let changed = false;
      for (const [from, to, minutes] of roads) {
        if (dist[from] + minutes < dist[to]) {
          dist[to] = dist[from] + minutes;
          changed = true;
        }
      }
      if (!changed) break;
    }
    for (let end = 0; end < n; end++) {
      if (end === start) continue;
      if (dist[end] === Infinity) unreachable++;
      else sum += dist[end];
    }
  }
  return [sum, unreachable];
}`,
    approach:
      "모든 쌍의 최단 거리는 플로이드–워셜로 세 겹 반복문 한 번에 구합니다. 점이 수백 개 이하일 때 가장 간단한 방법입니다.",
    keyIdea:
      "거쳐 가는 점 k를 바깥에서 하나씩 늘리며 `dist[i][j]`를 `dist[i][k] + dist[k][j]`로 줄여 봅니다.",
    time: "O(n^3)",
    space: "O(n^2)",
    note: "공방 100곳이면 100만 번 계산합니다.",
    pitfalls: [
      "k를 안쪽 반복문에 두어 틀린 답이 나옵니다.",
      "`dist[i][i]`를 0으로 두지 않습니다.",
      "길을 양쪽으로 넣습니다(이 문제는 한쪽 길).",
    ],
  },
  {
    slug: "dye-bundles",
    title: "모든 색을 갖추는 가장 적은 묶음",
    tags: ["비트마스크", "동적 계획법"],
    summary: "색 묶음을 가장 적게 골라 필요한 색을 모두 갖춥니다.",
    story:
      "작품에 색 `m`가지(0번부터)가 모두 필요합니다. 염료는 **묶음**으로만 팔고, 묶음마다 들어 있는 색이 다릅니다.\n\n모든 색을 갖추려면 묶음을 **적어도 몇 개** 사야 하는지 돌려주세요. 어떻게 사도 모자라는 색이 있으면 `-1`을 돌려줍니다.",
    inputs: [
      "`m`: 필요한 색의 수 (1 이상 12 이하)",
      "`bundles`: 묶음마다 든 색 번호 배열의 배열 (0개 이상 50개 이하)",
    ],
    output: "필요한 묶음의 최소 개수. 불가능하면 -1",
    params: "m, bundles",
    fallback: "-2",
    examples: [c([3, [[0, 1], [1, 2], [2]]], 2), c([2, [[0]]], -1)],
    hidden: [
      c([1, [[0]]], 1),
      c([3, [[0], [1], [2], [0, 1, 2]]], 1),
      c([4, [[0, 1], [2], [3], [1, 2, 3]]], 2),
      c(
        [
          4,
          [
            [0, 1],
            [1, 2],
            [2, 3],
            [3, 0],
          ],
        ],
        2,
      ),
      c(
        [
          5,
          [
            [0, 1, 2],
            [2, 3],
            [3, 4],
            [0, 4],
          ],
        ],
        2,
      ),
      c([3, []], -1),
    ],
    reread:
      "색이 12가지 이하라는 조건이 열쇠입니다. '지금까지 갖춘 색의 집합'은 많아야 2¹² = 4,096가지뿐이므로 **집합마다** 답을 구할 수 있습니다.",
    trace:
      "색 3가지, 묶음 `{0,1}`, `{1,2}`, `{2}`. `{0,1}`과 `{2}`를 사면(또는 `{0,1}`과 `{1,2}`) 모두 갖춥니다. 한 묶음으로는 안 되므로 답은 2입니다.",
    plan: "색의 집합을 **이진수 하나**로 나타냅니다. i번 색이 있으면 i번째 비트가 1입니다. `{0, 2}`는 `101₂ = 5`입니다. 두 집합을 합치는 일은 비트 OR(`|`) 한 번입니다. `need[mask]`를 '색 집합 mask를 갖추는 최소 묶음 수'로 두고, 갖출 수 있는 집합마다 묶음을 하나씩 더 사 봅니다.",
    edges: [
      "모든 색을 갖춘 집합은 `(1 << m) − 1`입니다.",
      "묶음을 사도 집합이 그대로이면(이미 가진 색뿐) 살 이유가 없습니다.",
    ],
    answer: `function solution(m, bundles) {
  // 묶음마다 든 색을 비트로 바꾼다. 색 i가 있으면 i번째 비트를 켠다(1 << i).
  const masks = bundles.map((colors) => {
    let mask = 0;
    for (const color of colors) mask |= 1 << color;
    return mask;
  });
  // 모든 색을 갖춘 집합. m = 3이면 111(이진수) = 7
  const full = (1 << m) - 1;
  // need[mask]: 색 집합 mask를 갖추는 데 필요한 가장 적은 묶음 수
  const need = new Array(full + 1).fill(Infinity);
  // 아무 색도 없는 상태는 묶음 0개
  need[0] = 0;
  // 묶음을 사면 집합이 커지기만 하므로(비트가 늘어남), 작은 수부터 차례로 보면 된다.
  for (let have = 0; have <= full; have++) {
    // 만들 수 없는 집합은 건너뛴다.
    if (need[have] === Infinity) continue;
    for (const mask of masks) {
      // 이 묶음을 하나 더 샀을 때 갖추게 되는 색 집합
      const next = have | mask;
      if (need[have] + 1 < need[next]) need[next] = need[have] + 1;
    }
  }
  return need[full] === Infinity ? -1 : need[full];
}`,
    reference: `function solution(m, bundles) {
  const masks = bundles.map((colors) => colors.reduce((mask, color) => mask | (1 << color), 0));
  const full = (1 << m) - 1;
  const seen = new Set([0]);
  let frontier = [0];
  for (let count = 0; frontier.length; count++) {
    const next = [];
    for (const have of frontier) {
      if (have === full) return count;
      for (const mask of masks) {
        const merged = have | mask;
        if (!seen.has(merged)) {
          seen.add(merged);
          next.push(merged);
        }
      }
    }
    frontier = next;
  }
  return -1;
}`,
    approach:
      "대상이 열 몇 개 이하이면 '무엇을 가졌는가'라는 집합 자체를 상태로 삼을 수 있습니다. 집합을 정수 하나로 적는 비트마스크가 그 도구입니다.",
    keyIdea: "집합은 정수, 합집합은 `|`. `need[have | mask] = min(…, need[have] + 1)`.",
    time: "O(2^m × b)",
    space: "O(2^m)",
    note: "색 집합 2^m가지마다 묶음 b개를 시도합니다. m이 12면 4,096 × 50번입니다.",
    pitfalls: [
      "'가장 많은 새 색을 주는 묶음부터' 사는 탐욕법을 씁니다(최적이 아닐 수 있음).",
      "`1 << color` 대신 `color`를 그대로 OR 합니다.",
    ],
  },
]);
