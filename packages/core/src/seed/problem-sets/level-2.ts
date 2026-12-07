// Lv.2 초급 문제 20개입니다. Map·Set, 정렬, 스택, 2차원 배열, 간단한 시뮬레이션을 다룹니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 기대값은 손으로 적었고, level-2.test.ts가 기준 풀이·모범 답안·해설 코드로 모두 다시 확인합니다.
import { buildProblems, c } from "./shared";

// 큰 입력은 식으로 만듭니다. 답을 식으로 알 수 있는 모양만 씁니다(모두 1이면 쌍의 수는 n(n−1)/2).
const manyOnes = new Array<number>(2_000).fill(1);
const longOnes = new Array<number>(10_000).fill(1);

export const level2Problems = buildProblems(2, [
  {
    slug: "color-tally",
    title: "가장 많이 쓴 색",
    tags: ["해시", "Map"],
    summary: "가장 자주 나온 색을 찾고, 같으면 사전순으로 앞선 색을 고릅니다.",
    story:
      "한 주 동안 쓴 색실을 쓴 순서대로 적었습니다. 다음 주에 넉넉히 주문할 색을 고르려고 합니다.\n\n**가장 많이 쓴 색**을 돌려주세요. 횟수가 같은 색이 여럿이면 사전순으로 가장 앞선 색을 돌려줍니다.",
    inputs: ["`colors`: 색 이름 배열 (1개 이상 10,000개 이하, 영문 소문자)"],
    output: "가장 많이 나온 색 이름",
    params: "colors",
    fallback: '""',
    examples: [c([["red", "blue", "red"]], "red"), c([["b", "a"]], "a")],
    hidden: [
      c([["x"]], "x"),
      c([["a", "b", "b", "a"]], "a"),
      c([["c", "c", "b", "b", "a"]], "b"),
      c([["navy", "navy", "navy"]], "navy"),
      c([["z", "y", "z", "y", "x", "x"]], "x"),
    ],
    reread:
      "할 일은 두 가지입니다. 색마다 **몇 번** 나왔는지 세고, 그 가운데 가장 큰 것을 고릅니다. 동점이면 사전순이 앞선 쪽입니다.",
    trace:
      "`[c, c, b, b, a]`를 세면 c 2번, b 2번, a 1번입니다. 2번이 가장 많고 c와 b가 동점이므로 사전순으로 앞선 `b`가 답입니다.",
    plan: "`Map`에 `색 → 횟수`를 적어 나갑니다. 다 센 뒤 Map을 돌며 '횟수가 더 크거나, 같으면서 이름이 더 앞서는' 색으로 바꿉니다.",
    edges: [
      "동점일 때 먼저 나온 색이 아니라 사전순으로 앞선 색입니다.",
      "색이 하나뿐이면 그 색입니다.",
    ],
    answer: `function solution(colors) {
  // 색 → 나온 횟수
  const counts = new Map();
  for (const color of colors) {
    // 처음 보는 색이면 get이 undefined를 돌려주므로 ?? 0으로 0부터 센다.
    counts.set(color, (counts.get(color) ?? 0) + 1);
  }
  let best = "";
  let bestCount = 0;
  // Map을 for...of로 돌면 [키, 값] 쌍이 나온다.
  for (const [color, count] of counts) {
    // 더 많이 나왔거나, 같은 횟수인데 사전순으로 앞서면 바꾼다.
    if (count > bestCount || (count === bestCount && color < best)) {
      best = color;
      bestCount = count;
    }
  }
  return best;
}`,
    reference: `function solution(colors) {
  const counts = {};
  for (const color of colors) counts[color] = (counts[color] || 0) + 1;
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || (a < b ? -1 : 1))[0];
}`,
    approach:
      "'몇 번 나왔는가'를 물으면 먼저 `Map`으로 세는 것을 떠올립니다. 세고 나면 문제는 '가장 큰 값 찾기'로 바뀝니다.",
    keyIdea: "`map.set(key, (map.get(key) ?? 0) + 1)`이 개수 세기의 기본 한 줄입니다.",
    time: "O(n)",
    space: "O(k)",
    note: "색 n개를 한 번씩 세고, 서로 다른 색 k가지를 Map에 담습니다.",
    pitfalls: [
      "동점일 때 먼저 나온 색을 돌려줍니다.",
      "색마다 배열 전체를 다시 세어 O(n²)이 됩니다.",
    ],
  },
  {
    slug: "sort-spools",
    title: "실패 정리하기",
    tags: ["정렬"],
    summary: "실패를 남은 길이가 긴 순서로, 같으면 이름순으로 정렬합니다.",
    story:
      "실패마다 `[이름, 남은 길이]`가 적혀 있습니다. 선반에 **남은 길이가 긴 것부터** 놓고, 길이가 같으면 **이름의 사전순**으로 놓습니다.\n\n정리한 순서대로 이름만 담은 배열을 돌려주세요.",
    inputs: [
      "`spools`: `[이름, 길이]` 배열 (0개 이상 1,000개 이하, 이름은 영문 소문자이고 서로 다름, 길이는 1 이상 10,000 이하)",
    ],
    output: "정리한 순서의 이름 배열",
    params: "spools",
    fallback: '[""]',
    examples: [
      c(
        [
          [
            ["a", 3],
            ["b", 5],
          ],
        ],
        ["b", "a"],
      ),
      c(
        [
          [
            ["silk", 2],
            ["cotton", 2],
          ],
        ],
        ["cotton", "silk"],
      ),
    ],
    hidden: [
      c([[]], []),
      c([[["x", 1]]], ["x"]),
      c(
        [
          [
            ["b", 1],
            ["a", 1],
            ["c", 1],
          ],
        ],
        ["a", "b", "c"],
      ),
      c(
        [
          [
            ["a", 1],
            ["b", 2],
            ["c", 3],
          ],
        ],
        ["c", "b", "a"],
      ),
      c(
        [
          [
            ["wool", 5],
            ["hemp", 9],
            ["jute", 5],
            ["flax", 1],
          ],
        ],
        ["hemp", "jute", "wool", "flax"],
      ),
    ],
    reread: "정렬 기준이 두 개입니다. 첫째는 길이 **내림차순**, 둘째는 이름 **오름차순**입니다.",
    trace:
      "`[wool 5, hemp 9, jute 5, flax 1]`에서 hemp(9)가 맨 앞입니다. 길이 5인 wool과 jute는 이름순으로 jute, wool입니다. 마지막이 flax(1)입니다.",
    plan: "`sort`의 비교 함수는 '음수면 a가 앞, 양수면 b가 앞'입니다. 길이가 다르면 `b의 길이 − a의 길이`를 돌려주고, 같으면 이름을 비교합니다.",
    edges: ["`sort`는 원래 배열을 고칩니다. 복사한 뒤 정렬합니다.", "빈 배열은 빈 배열입니다."],
    answer: `function solution(spools) {
  // sort는 배열을 직접 바꾸므로 복사본을 정렬한다.
  const sorted = [...spools].sort((a, b) => {
    // 길이가 다르면 긴 쪽이 앞에 온다(내림차순이라 b - a).
    if (a[1] !== b[1]) return b[1] - a[1];
    // 길이가 같으면 이름이 사전순으로 앞선 쪽이 앞에 온다.
    return a[0] < b[0] ? -1 : 1;
  });
  // [이름, 길이]에서 이름만 꺼낸다.
  return sorted.map((spool) => spool[0]);
}`,
    reference: `function solution(spools) {
  return spools
    .map(([name, length]) => ({ name, length }))
    .sort((a, b) => b.length - a.length || a.name.localeCompare(b.name, "en"))
    .map((spool) => spool.name);
}`,
    approach:
      "기준이 여러 개인 정렬입니다. 비교 함수 안에서 첫째 기준이 같을 때만 둘째 기준으로 넘어갑니다.",
    keyIdea: "비교 함수는 음수·양수·0으로 순서를 알립니다. 내림차순은 `b - a`입니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "정렬이 n log n이고, 복사본과 이름 배열에 n칸을 씁니다.",
    pitfalls: [
      "비교 함수 없이 `sort()`를 불러 숫자를 문자열처럼 정렬합니다.",
      "길이를 오름차순으로 정렬합니다.",
    ],
  },
  {
    slug: "unique-dyes",
    title: "겹치는 염료 빼기",
    tags: ["해시", "Set"],
    summary: "처음 나온 순서를 지키며 겹치는 값을 뺍니다.",
    story:
      "주문서에 염료 이름이 여러 번 겹쳐 적혀 있습니다. 같은 염료는 한 번만 주문하면 됩니다.\n\n**처음 나온 순서**를 지키면서 겹치는 이름을 뺀 배열을 돌려주세요.",
    inputs: ["`dyes`: 염료 이름 배열 (0개 이상 10,000개 이하)"],
    output: "겹치는 이름을 뺀 배열(처음 나온 순서)",
    params: "dyes",
    fallback: '[""]',
    examples: [c([["red", "blue", "red"]], ["red", "blue"]), c([["a", "a", "a"]], ["a"])],
    hidden: [
      c([[]], []),
      c([["a", "b", "c"]], ["a", "b", "c"]),
      c([["b", "a", "b", "a"]], ["b", "a"]),
      c([["x"]], ["x"]),
      c([["k", "m", "k", "n", "m"]], ["k", "m", "n"]),
    ],
    reread: "이름마다 '전에 본 적이 있는가'를 알아야 합니다. 본 적이 없을 때만 결과에 넣습니다.",
    trace:
      "`[b, a, b, a]`에서 b(처음) 넣음, a(처음) 넣음, b(본 적 있음) 건너뜀, a 건너뜀. `[b, a]`입니다.",
    plan: "`Set`은 '들어 있는가'를 한 번에 알려 줍니다. 본 이름을 Set에 넣어 두고, 없을 때만 결과 배열에 붙입니다.",
    edges: ["정렬하면 순서가 바뀝니다. 처음 나온 순서를 지킵니다.", "빈 배열은 빈 배열입니다."],
    answer: `function solution(dyes) {
  // 이미 본 이름을 기억하는 Set
  const seen = new Set();
  const unique = [];
  for (const dye of dyes) {
    // has는 들어 있는지를 바로 알려 준다.
    if (!seen.has(dye)) {
      seen.add(dye);
      unique.push(dye);
    }
  }
  return unique;
}`,
    reference: `function solution(dyes) {
  return dyes.filter((dye, index) => dyes.indexOf(dye) === index);
}`,
    approach:
      "'전에 본 적이 있는가'를 묻는 문제는 `Set`을 떠올립니다. 배열의 `includes`는 처음부터 다시 훑지만, Set의 `has`는 바로 답합니다.",
    keyIdea: "본 것을 Set에 적어 두면 겹침 확인이 한 번에 끝납니다.",
    time: "O(n)",
    space: "O(n)",
    note: "이름 n개를 한 번씩 보고, Set과 결과 배열에 많아야 n개를 담습니다.",
    pitfalls: [
      "결과 배열에 `includes`로 확인해 O(n²)이 됩니다.",
      "정렬한 뒤 이웃끼리 비교해 순서를 잃습니다.",
    ],
  },
  {
    slug: "stitch-brackets",
    title: "고리 짝 맞추기",
    tags: ["스택", "문자열"],
    summary: "세 종류의 고리가 올바르게 열리고 닫히는지 확인합니다.",
    story:
      "코바늘 도안에서 고리를 여는 기호 `(`, `[`, `{`와 닫는 기호 `)`, `]`, `}`를 씁니다. 고리는 **가장 나중에 연 것부터** 닫아야 풀리지 않습니다.\n\n도안의 기호가 모두 올바르게 짝지어져 있으면 `true`, 아니면 `false`를 돌려주세요.",
    inputs: ["`pattern`: `()[]{}`로만 된 문자열 (길이 0 이상 10,000 이하)"],
    output: "올바르면 `true`, 아니면 `false`",
    params: "pattern",
    fallback: "null",
    examples: [c(["([])"], true), c(["(]"], false)],
    hidden: [
      c([""], true),
      c(["("], false),
      c([")("], false),
      c(["{[()]}()"], true),
      c(["([)]"], false),
      c(["((("], false),
      c(["{}[]()"], true),
    ],
    reread:
      "닫는 기호는 **가장 최근에 열린** 기호와 같은 종류여야 합니다. 그리고 끝났을 때 열린 채 남은 기호가 없어야 합니다.",
    trace:
      "`([)]`를 봅니다. `(` 쌓음, `[` 쌓음, `)`가 나왔는데 맨 위는 `[`입니다. 짝이 맞지 않으므로 `false`입니다.",
    plan: "'가장 나중 것부터 꺼낸다'는 **스택**입니다. 여는 기호는 `push`, 닫는 기호가 나오면 `pop`해서 짝이 맞는지 봅니다.",
    edges: [
      "닫는 기호가 먼저 나오면 스택이 비어 있습니다. `false`입니다.",
      "끝까지 본 뒤 스택이 비어 있어야 합니다(`(((`).",
    ],
    answer: `function solution(pattern) {
  // 닫는 기호 → 짝이 되는 여는 기호
  const pair = { ")": "(", "]": "[", "}": "{" };
  // 아직 닫히지 않은 여는 기호를 쌓아 두는 스택
  const stack = [];
  for (const symbol of pattern) {
    if (symbol in pair) {
      // 닫는 기호다. 맨 위를 꺼내 짝이 맞는지 본다.
      // 스택이 비어 있으면 pop은 undefined를 돌려주므로 역시 맞지 않는다.
      if (stack.pop() !== pair[symbol]) return false;
    } else {
      // 여는 기호는 쌓아 둔다.
      stack.push(symbol);
    }
  }
  // 열린 채 남은 기호가 없어야 한다.
  return stack.length === 0;
}`,
    reference: `function solution(pattern) {
  let rest = pattern;
  let before = "";
  while (rest !== before) {
    before = rest;
    rest = rest.replace("()", "").replace("[]", "").replace("{}", "");
  }
  return rest === "";
}`,
    approach:
      "'가장 최근 것과 짝을 맞춘다'는 스택의 대표 문제입니다. 배열의 `push`·`pop`만으로 스택을 만들 수 있습니다.",
    keyIdea: "여는 기호는 쌓고, 닫는 기호가 나오면 맨 위와 짝을 맞춥니다.",
    time: "O(n)",
    space: "O(n)",
    note: "기호 n개를 한 번씩 보고, 스택에 많아야 n개를 쌓습니다.",
    pitfalls: [
      "여는 기호와 닫는 기호의 개수만 세어 `([)]`를 통과시킵니다.",
      "끝난 뒤 스택이 비었는지 확인하지 않습니다.",
    ],
  },
  {
    slug: "ribbon-mirror",
    title: "거울 리본",
    tags: ["문자열", "투 포인터"],
    summary: "글자와 숫자만 보았을 때 앞뒤가 같은 문장인지 확인합니다.",
    story:
      "리본에 문장을 수놓았습니다. 띄어쓰기·문장 부호는 빼고 **영문자와 숫자만**, 대소문자를 가리지 않고 읽었을 때 앞에서 읽으나 뒤에서 읽으나 같으면 '거울 리본'입니다.\n\n거울 리본이면 `true`, 아니면 `false`를 돌려주세요.",
    inputs: ["`text`: 문자열 (길이 0 이상 10,000 이하, 아스키 문자)"],
    output: "거울 리본이면 `true`",
    params: "text",
    fallback: "null",
    examples: [c(["No lemon, no melon"], true), c(["silk"], false)],
    hidden: [
      c([""], true),
      c(["Level"], true),
      c(["A-b-a"], true),
      c(["a1b2"], false),
      c(["ab_a"], true),
      c(["0P"], false),
    ],
    reread:
      "비교 전에 두 가지를 정리합니다. 영문자·숫자가 아닌 글자를 빼고, 모두 소문자로 맞춥니다.",
    trace:
      "`A-b-a`에서 글자만 남기고 소문자로 바꾸면 `aba`입니다. 양 끝 a와 a가 같고, 가운데 b 하나가 남으므로 `true`입니다.",
    plan: "정리한 문자열의 양 끝에 손가락을 하나씩 두고 가운데로 좁혀 옵니다. 다른 글자를 만나면 바로 `false`입니다. 이렇게 두 자리를 함께 움직이는 방법을 **투 포인터**라고 합니다.",
    edges: [
      "글자가 하나도 없으면(빈 문자열, 부호만) `true`입니다.",
      "숫자도 비교 대상입니다(`0P`는 `0p`로 다름).",
    ],
    answer: `function solution(text) {
  // 소문자로 바꾼 뒤, 영문자·숫자가 아닌 글자를 모두 지운다.
  // [^a-z0-9]는 "a~z, 0~9가 아닌 글자"라는 뜻이고 g는 "모두"라는 뜻이다.
  const clean = text.toLowerCase().replace(/[^a-z0-9]/g, "");
  let left = 0;
  let right = clean.length - 1;
  // 두 자리가 만나기 전까지 양 끝을 비교하며 좁혀 온다.
  while (left < right) {
    if (clean[left] !== clean[right]) return false;
    left++;
    right--;
  }
  return true;
}`,
    reference: `function solution(text) {
  const clean = [...text.toLowerCase()].filter((ch) => /[a-z0-9]/.test(ch));
  return clean.join("") === [...clean].reverse().join("");
}`,
    approach:
      "입력을 먼저 비교하기 좋은 모양으로 정리한 다음, 양 끝에서 가운데로 좁혀 오며 비교합니다.",
    keyIdea: "양 끝에서 시작하는 두 자리(left, right)가 만날 때까지만 비교하면 됩니다.",
    time: "O(n)",
    space: "O(n)",
    note: "정리한 문자열을 만드는 데 n, 비교는 절반만 합니다.",
    pitfalls: [
      "대소문자를 맞추지 않아 `Level`이 `false`가 됩니다.",
      "밑줄·하이픈 같은 부호를 지우지 않습니다.",
    ],
  },
  {
    slug: "cloth-rotate",
    title: "천 돌려 놓기",
    tags: ["2차원 배열", "구현"],
    summary: "격자 무늬 천을 시계 방향으로 90도 돌립니다.",
    story:
      "격자 무늬 천을 작업대에 **시계 방향으로 90도** 돌려 놓으려고 합니다. 칸마다 색 번호가 적혀 있습니다.\n\n돌린 뒤의 격자를 2차원 배열로 돌려주세요.",
    inputs: ["`cloth`: 정수 2차원 배열 (행·열 1 이상 50 이하, 모든 행의 길이가 같음)"],
    output: "시계 방향으로 90도 돌린 2차원 배열",
    extra:
      "### 한눈에 보기\n\n| 원래 자리 (행, 열) | 돌린 뒤 자리 |\n| :---: | :---: |\n| (0, 0) | (0, R − 1) |\n| (R − 1, 0) | (0, 0) |\n| (r, c) | (c, R − 1 − r) |\n\nR은 원래 천의 행 수입니다. 왼쪽 아래 칸이 왼쪽 위로 올라옵니다.",
    params: "cloth",
    fallback: "[]",
    examples: [
      c(
        [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        [
          [3, 1],
          [4, 2],
        ],
      ),
      c([[[1, 2, 3]]], [[1], [2], [3]]),
    ],
    hidden: [
      c([[[1]]], [[1]]),
      c([[[1], [2], [3]]], [[3, 2, 1]]),
      c(
        [
          [
            [1, 2, 3],
            [4, 5, 6],
          ],
        ],
        [
          [4, 1],
          [5, 2],
          [6, 3],
        ],
      ),
      c(
        [
          [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9],
          ],
        ],
        [
          [7, 4, 1],
          [8, 5, 2],
          [9, 6, 3],
        ],
      ),
      c(
        [
          [
            [0, 0],
            [0, 1],
          ],
        ],
        [
          [0, 0],
          [1, 0],
        ],
      ),
    ],
    reread:
      "행이 R개, 열이 C개인 천을 돌리면 행이 C개, 열이 R개가 됩니다. 정사각형이 아닐 수 있다는 점에 주의합니다.",
    trace:
      "`[[1, 2], [3, 4]]`에서 원래 (0행, 0열)의 1은 돌린 뒤 (0행, 1열)로 갑니다. (1행, 0열)의 3은 (0행, 0열)로 갑니다. 규칙은 **(r, c) → (c, R − 1 − r)** 입니다.",
    plan: "먼저 C행 R열짜리 빈 격자를 만들고, 원래 칸을 하나씩 새 자리로 옮겨 적습니다. 규칙을 외우기보다 작은 예 두 칸을 손으로 옮겨 보고 식을 세웁니다.",
    edges: ["가로로 긴 천은 세로로 긴 천이 됩니다.", "1×1 천은 그대로입니다."],
    answer: `function solution(cloth) {
  const rows = cloth.length;
  const cols = cloth[0].length;
  // 돌린 뒤에는 행이 cols개, 열이 rows개다.
  // Array.from의 두 번째 인자는 칸마다 값을 만드는 함수다. 행마다 새 배열을 만들어야 한다.
  const turned = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // (r, c)에 있던 칸은 (c, rows - 1 - r)로 간다.
      turned[c][rows - 1 - r] = cloth[r][c];
    }
  }
  return turned;
}`,
    reference: `function solution(cloth) {
  return cloth[0].map((_, c) => cloth.map((row) => row[c]).reverse());
}`,
    approach:
      "2차원 배열의 칸을 규칙에 따라 다른 자리로 옮기는 문제입니다. 자리 규칙은 작은 예에서 직접 찾아냅니다.",
    keyIdea: "시계 방향 90도는 (r, c) → (c, R − 1 − r)입니다.",
    time: "O(R × C)",
    space: "O(R × C)",
    note: "모든 칸을 한 번씩 옮기고, 같은 넓이의 새 격자를 만듭니다.",
    pitfalls: [
      "`new Array(n).fill([])`로 만들어 모든 행이 같은 배열을 가리킵니다.",
      "정사각형만 생각해 행·열 수를 바꾸지 않습니다.",
    ],
  },
  {
    slug: "pair-lengths",
    title: "두 가닥으로 길이 맞추기",
    tags: ["해시", "Map"],
    summary: "두 실의 길이 합이 목표와 같은 쌍이 몇 개인지 셉니다.",
    story:
      "실 두 가닥을 이어 길이가 정확히 `target`인 끈을 만들려고 합니다.\n\n서로 다른 두 실을 고르는 방법 가운데 길이의 합이 `target`인 **쌍의 수**를 돌려주세요. 길이가 같아도 다른 자리에 있으면 다른 실입니다.",
    inputs: [
      "`lengths`: 실 길이 배열 (0개 이상 2,000개 이하, 각 값은 1 이상 10,000 이하)",
      "`target`: 목표 길이 (1 이상 20,000 이하)",
    ],
    output: "합이 `target`인 쌍의 수",
    params: "lengths, target",
    fallback: "-1",
    examples: [c([[1, 4, 2, 3], 5], 2), c([[2, 2, 2], 4], 3)],
    hidden: [
      c([[], 1], 0),
      c([[5], 5], 0),
      c([[1, 1, 1, 1], 2], 6),
      c([[3, 7, 3, 7], 10], 4),
      c([[1, 2, 3], 100], 0),
      c([manyOnes, 2], 1_999_000),
    ],
    reread:
      "같은 실을 두 번 쓸 수 없고, (a, b)와 (b, a)는 같은 쌍입니다. 자리 번호로 보면 `i < j`인 쌍을 셉니다.",
    trace: "`[2, 2, 2]`, target 4에서는 (0,1), (0,2), (1,2) 세 쌍이 모두 4입니다. 답은 3입니다.",
    plan: "실 하나를 볼 때 필요한 짝의 길이는 `target − 길이`로 정해집니다. **앞에서 본 실** 가운데 그 길이가 몇 개였는지를 Map에서 꺼내 더하면, 모든 쌍을 한 번씩만 세게 됩니다.",
    edges: [
      "지금 보는 실을 Map에 넣기 **전에** 짝을 셉니다. 그래야 자기 자신과 짝짓지 않습니다.",
      "같은 길이가 여러 개면 그만큼 쌍이 늘어납니다.",
    ],
    answer: `function solution(lengths, target) {
  // 지금까지 본 길이 → 개수
  const seen = new Map();
  let pairs = 0;
  for (const length of lengths) {
    // 이 실과 합쳐 target이 되려면 짝의 길이는 이 값이어야 한다.
    const need = target - length;
    // 앞에서 본 실 가운데 그 길이인 것의 수만큼 쌍이 생긴다.
    pairs += seen.get(need) ?? 0;
    // 짝을 센 뒤에 자신을 기록한다. 순서를 바꾸면 자기 자신과 짝이 된다.
    seen.set(length, (seen.get(length) ?? 0) + 1);
  }
  return pairs;
}`,
    reference: `function solution(lengths, target) {
  let pairs = 0;
  for (let i = 0; i < lengths.length; i++) {
    for (let j = i + 1; j < lengths.length; j++) {
      if (lengths[i] + lengths[j] === target) pairs++;
    }
  }
  return pairs;
}`,
    approach:
      "모든 쌍을 다 확인하면 O(n²)입니다. '필요한 짝'을 식으로 구하고 Map에서 바로 찾으면 한 번 훑는 것으로 끝납니다.",
    keyIdea: "'앞에서 본 것'만 Map에 두면 쌍을 두 번 세지 않습니다.",
    time: "O(n)",
    space: "O(n)",
    note: "실 n개를 한 번씩 보고 Map에서 바로 찾습니다.",
    pitfalls: [
      "자신을 Map에 먼저 넣어 `[5]`, target 10에서 1을 돌려줍니다.",
      "쌍이 있는지만 확인하고 개수를 세지 않습니다.",
    ],
  },
  {
    slug: "stitch-shorthand",
    title: "같은 땀 줄여 적기",
    tags: ["문자열", "구현"],
    summary: "이어진 같은 글자를 글자와 횟수로 줄여 적습니다.",
    story:
      "도안에 같은 땀 기호가 길게 이어지면 읽기 어렵습니다. **이어진 같은 글자**를 `글자 + 횟수`로 줄여 적습니다. 한 번만 나온 글자는 횟수를 적지 않습니다.\n\n줄여 적은 문자열을 돌려주세요.",
    inputs: ["`stitches`: 영문 소문자로 된 문자열 (길이 0 이상 10,000 이하)"],
    output: "줄여 적은 문자열",
    params: "stitches",
    fallback: '"-"',
    examples: [c(["aaabcc"], "a3bc2"), c(["abc"], "abc")],
    hidden: [
      c([""], ""),
      c(["zzzzzzzzzzzz"], "z12"),
      c(["aabbaa"], "a2b2a2"),
      c(["x"], "x"),
      c(["kkkm"], "k3m"),
    ],
    reread:
      "**이어진** 구간만 묶습니다. `aabbaa`의 앞쪽 a와 뒤쪽 a는 떨어져 있으므로 따로 적습니다.",
    trace: "`aaabcc`는 a가 3번, b가 1번, c가 2번 이어집니다. `a3` + `b` + `c2` = `a3bc2`입니다.",
    plan: "구간의 시작 자리를 기억하고, 같은 글자가 끝나는 자리까지 나아갑니다. 구간 길이가 1보다 크면 숫자를 붙입니다. 그다음 구간은 끝난 자리에서 다시 시작합니다.",
    edges: ["마지막 구간을 빠뜨리지 않습니다.", "횟수가 두 자리 이상(12)일 수 있습니다."],
    answer: `function solution(stitches) {
  let out = "";
  // i는 지금 구간의 시작 자리
  let i = 0;
  while (i < stitches.length) {
    // j를 같은 글자가 끝나는 자리까지 민다.
    let j = i;
    while (j < stitches.length && stitches[j] === stitches[i]) j++;
    // 구간의 길이
    const run = j - i;
    // 한 번이면 글자만, 여러 번이면 글자와 횟수를 적는다.
    out += run === 1 ? stitches[i] : stitches[i] + run;
    // 다음 구간은 j에서 시작한다.
    i = j;
  }
  return out;
}`,
    reference: `function solution(stitches) {
  return stitches.replace(/(.)\\1*/g, (run, ch) => (run.length === 1 ? ch : ch + run.length));
}`,
    approach:
      "문자열을 '같은 글자가 이어진 구간'으로 나누어 보는 문제입니다. 구간의 시작과 끝, 두 자리를 들고 다닙니다.",
    keyIdea: "안쪽 반복문이 구간의 끝을 찾고, 바깥 반복문은 그 끝에서 다음 구간을 시작합니다.",
    time: "O(n)",
    space: "O(n)",
    note: "반복문이 두 겹이지만 j는 뒤로 돌아가지 않으므로 글자마다 한 번씩만 봅니다.",
    pitfalls: ["떨어져 있는 같은 글자를 합쳐 셉니다.", "한 번 나온 글자에도 1을 붙입니다."],
  },
  {
    slug: "shelf-turn",
    title: "돌아가는 선반",
    tags: ["배열", "나머지"],
    summary: "배열을 오른쪽으로 k칸 돌립니다.",
    story:
      "둥근 선반에 실패가 놓여 있습니다. 선반을 **오른쪽으로 `k`칸** 돌리면 맨 뒤에 있던 실패가 앞으로 넘어옵니다.\n\n돌린 뒤의 순서를 새 배열로 돌려주세요.",
    inputs: [
      "`spools`: 실패 번호 배열 (0개 이상 10,000개 이하)",
      "`k`: 돌리는 칸 수 (0 이상 1,000,000,000 이하)",
    ],
    output: "오른쪽으로 `k`칸 돌린 배열",
    params: "spools, k",
    fallback: "[0]",
    examples: [c([[1, 2, 3, 4, 5], 2], [4, 5, 1, 2, 3]), c([[1, 2, 3], 3], [1, 2, 3])],
    hidden: [
      c([[], 5], []),
      c([[7], 100], [7]),
      c([[1, 2], 1], [2, 1]),
      c([[1, 2, 3, 4], 6], [3, 4, 1, 2]),
      c([[1, 2, 3], 0], [1, 2, 3]),
    ],
    reread:
      "`k`가 배열 길이보다 훨씬 클 수 있습니다. 길이만큼 돌리면 제자리이므로 **나머지**만 돌리면 됩니다.",
    trace:
      "`[1, 2, 3, 4]`를 6칸 돌리는 것은 6 % 4 = 2칸 돌리는 것과 같습니다. 뒤의 두 개 `[3, 4]`가 앞으로 와 `[3, 4, 1, 2]`입니다.",
    plan: "실제로 한 칸씩 `k`번 돌리면 `k`가 10억일 때 끝나지 않습니다. `k % 길이`만큼만 돌리면 되고, 그것은 **뒤쪽 조각을 잘라 앞에 붙이는 것**과 같습니다.",
    edges: [
      "빈 배열에서는 `k % 0`이 `NaN`입니다. 먼저 걸러 냅니다.",
      "`k`가 길이의 배수이면 그대로입니다.",
    ],
    answer: `function solution(spools, k) {
  const n = spools.length;
  // 빈 선반은 돌려도 빈 선반이다. 0으로 나누는 것도 막는다.
  if (n === 0) return [];
  // 길이만큼 돌리면 제자리이므로 나머지만 돌린다.
  const shift = k % n;
  // slice(시작, 끝)은 그 구간을 잘라 새 배열로 돌려준다.
  // 뒤쪽 shift개를 앞에, 나머지를 뒤에 붙인다.
  return [...spools.slice(n - shift), ...spools.slice(0, n - shift)];
}`,
    reference: `function solution(spools, k) {
  const n = spools.length;
  return spools.map((_, i) => spools[(((i - k) % n) + n) % n]);
}`,
    approach:
      "'돌린다'는 말을 그대로 따라 하지 않고, 결과가 어떤 모양인지 먼저 생각합니다. 뒤 조각과 앞 조각의 자리만 바뀝니다.",
    keyIdea: "`k % n`으로 줄인 뒤, 뒤쪽 `shift`개를 앞에 붙입니다.",
    time: "O(n)",
    space: "O(n)",
    note: "`k`의 크기와 상관없이 배열을 한 번 복사합니다.",
    pitfalls: [
      "한 칸씩 `k`번 돌려 시간 초과가 납니다.",
      "빈 배열에서 `NaN`으로 `slice`를 부릅니다.",
    ],
  },
  {
    slug: "common-colors",
    title: "두 상자에 다 있는 색",
    tags: ["해시", "Set", "정렬"],
    summary: "두 배열에 모두 들어 있는 값을 겹치지 않게 사전순으로 모읍니다.",
    story:
      "두 공방이 가진 색실 목록이 있습니다. 함께 만드는 작품에는 **두 공방 모두 가진 색**만 쓸 수 있습니다.\n\n두 목록에 모두 있는 색을 겹치지 않게, 사전순으로 담은 배열을 돌려주세요.",
    inputs: ["`a`, `b`: 색 이름 배열 (각각 0개 이상 10,000개 이하, 영문 소문자)"],
    output: "두 배열에 모두 있는 색의 배열(겹침 없이, 사전순)",
    params: "a, b",
    fallback: '[""]',
    examples: [
      c(
        [
          ["red", "blue"],
          ["blue", "green"],
        ],
        ["blue"],
      ),
      c([["a"], ["b"]], []),
    ],
    hidden: [
      c([[], []], []),
      c(
        [
          ["b", "a", "b"],
          ["a", "b", "a"],
        ],
        ["a", "b"],
      ),
      c(
        [
          ["x", "y", "z"],
          ["z", "y", "x"],
        ],
        ["x", "y", "z"],
      ),
      c([["a", "a"], ["a"]], ["a"]),
      c(
        [
          ["m", "k"],
          ["k", "k", "p"],
        ],
        ["k"],
      ),
    ],
    reread: "목록 안에 같은 색이 여러 번 있어도 결과에는 한 번만 넣습니다. 결과는 사전순입니다.",
    trace: "`[b, a, b]`와 `[a, b, a]`에 모두 있는 색은 a와 b입니다. 사전순으로 `[a, b]`입니다.",
    plan: "한쪽 목록을 Set으로 바꿔 두면 '저쪽에도 있는가'를 바로 알 수 있습니다. 결과도 Set에 모으면 겹침이 저절로 사라집니다. 마지막에 정렬합니다.",
    edges: ["같은 색이 결과에 두 번 들어가지 않게 합니다.", "공통 색이 없으면 빈 배열입니다."],
    answer: `function solution(a, b) {
  // a의 색을 Set에 담아 "a에 있는가"를 바로 답하게 한다.
  const inA = new Set(a);
  // 공통 색. Set이라 같은 색을 여러 번 넣어도 하나만 남는다.
  const common = new Set();
  for (const color of b) {
    if (inA.has(color)) common.add(color);
  }
  // Set을 배열로 바꿔 정렬한다. 문자열 배열은 sort()만으로 사전순이 된다.
  return [...common].sort();
}`,
    reference: `function solution(a, b) {
  return [...new Set(a)].filter((color) => b.includes(color)).sort();
}`,
    approach:
      "두 묶음의 '교집합'을 구하는 문제입니다. 한쪽을 Set으로 만들어 두고 다른 쪽을 훑습니다.",
    keyIdea: "Set은 겹침을 없애는 일과 '들어 있는가' 확인을 함께 해 줍니다.",
    time: "O(n log n)",
    space: "O(n)",
    note: "Set을 만들고 훑는 데 n, 마지막 정렬에 n log n이 듭니다.",
    pitfalls: ["`b.includes`를 반복해 O(n²)이 됩니다.", "결과의 겹침을 없애지 않습니다."],
  },
  {
    slug: "heaviest-row",
    title: "가장 촘촘한 줄",
    tags: ["2차원 배열"],
    summary: "행마다 합을 구해 합이 가장 큰 행의 번호를 찾습니다.",
    story:
      "베틀로 짠 천의 칸마다 쓴 실의 양이 적혀 있습니다. 실을 가장 많이 쓴 **줄(행)** 을 찾아 다시 살펴보려고 합니다.\n\n합이 가장 큰 행의 번호(0부터)를 돌려주세요. 같은 합이 여럿이면 가장 위(작은 번호)의 행입니다.",
    inputs: ["`cloth`: 정수 2차원 배열 (행·열 1 이상 100 이하, 각 값은 0 이상 1,000 이하)"],
    output: "합이 가장 큰 행의 번호",
    params: "cloth",
    fallback: "-1",
    examples: [
      c(
        [
          [
            [1, 2],
            [3, 4],
          ],
        ],
        1,
      ),
      c([[[5], [5]]], 0),
    ],
    hidden: [
      c([[[0]]], 0),
      c(
        [
          [
            [1, 1, 1],
            [3, 0, 0],
            [2, 2, 0],
          ],
        ],
        2,
      ),
      c(
        [
          [
            [9, 0],
            [1, 1],
            [4, 4],
          ],
        ],
        0,
      ),
      c([[[1, 2, 3]]], 0),
      c(
        [
          [
            [0, 0],
            [0, 1],
            [1, 0],
          ],
        ],
        1,
      ),
    ],
    reread:
      "2차원 배열을 **행 단위**로 봅니다. 행마다 합을 구하고, 그 합들 가운데 최댓값의 자리를 찾습니다.",
    trace: "`[[1,1,1], [3,0,0], [2,2,0]]`의 행 합은 3, 3, 4입니다. 가장 큰 4는 2번 행입니다.",
    plan: "바깥 반복문은 행을, 안쪽 반복문은 그 행의 칸을 돕니다. 행의 합이 지금까지의 최댓값보다 **클 때만** 자리를 바꿉니다.",
    edges: [
      "합이 같으면 위쪽 행을 고릅니다(`>`로 비교).",
      "모든 값이 0이어도 0번 행을 돌려줍니다.",
    ],
    answer: `function solution(cloth) {
  let bestRow = 0;
  // 아직 아무 행도 보지 않았으므로 어떤 합보다도 작은 값으로 시작한다.
  let bestSum = -1;
  for (let r = 0; r < cloth.length; r++) {
    // 이 행의 합
    let sum = 0;
    for (const amount of cloth[r]) sum += amount;
    // 더 클 때만 바꾼다. 같으면 위쪽 행이 남는다.
    if (sum > bestSum) {
      bestSum = sum;
      bestRow = r;
    }
  }
  return bestRow;
}`,
    reference: `function solution(cloth) {
  const sums = cloth.map((row) => row.reduce((a, b) => a + b, 0));
  return sums.indexOf(Math.max(...sums));
}`,
    approach: "2차원 배열은 '배열의 배열'입니다. 행 하나를 꺼내면 익숙한 1차원 합계 문제가 됩니다.",
    keyIdea: "행의 합을 담는 변수는 **행마다 새로** 0에서 시작해야 합니다.",
    time: "O(R × C)",
    space: "O(1)",
    note: "모든 칸을 한 번씩 더합니다.",
    pitfalls: [
      "합 변수를 바깥에 두어 앞 행의 합이 이어집니다.",
      "최댓값의 처음 값을 0으로 두어 모든 합이 0일 때 자리를 바꾸지 못합니다(이 문제에서는 0번이라 우연히 맞음).",
    ],
  },
  {
    slug: "same-letters",
    title: "글자만 섞은 이름표",
    tags: ["문자열", "해시"],
    summary: "두 낱말이 같은 글자를 같은 수만큼 쓰는지 확인합니다.",
    story:
      "이름표의 글자 조각이 떨어져 순서가 섞였습니다. 두 낱말이 **같은 글자를 같은 개수만큼** 쓴다면 같은 이름표에서 나온 것으로 봅니다.\n\n같은 이름표에서 나왔으면 `true`, 아니면 `false`를 돌려주세요.",
    inputs: ["`a`, `b`: 영문 소문자로 된 문자열 (각각 길이 0 이상 10,000 이하)"],
    output: "글자 구성이 같으면 `true`",
    params: "a, b",
    fallback: "null",
    examples: [c(["silk", "kils"], true), c(["loom", "moon"], false)],
    hidden: [
      c(["", ""], true),
      c(["a", "aa"], false),
      c(["aabb", "abab"], true),
      c(["abc", "abd"], false),
      c(["thread", "dearth"], true),
    ],
    reread:
      "순서는 상관없고 **글자마다의 개수**가 같아야 합니다. 길이가 다르면 볼 것도 없이 `false`입니다.",
    trace:
      "`loom`은 l 1, o 2, m 1이고 `moon`은 m 1, o 2, n 1입니다. l과 n이 다르므로 `false`입니다.",
    plan: "첫 낱말의 글자를 세어 올리고, 둘째 낱말의 글자로 세어 내립니다. 내리다가 0 아래로 내려가는 글자가 있으면 다릅니다. 길이가 같다는 것을 먼저 확인했으므로, 끝까지 문제가 없으면 모두 0이 됩니다.",
    edges: ["길이가 다르면 바로 `false`입니다.", "두 낱말 모두 빈 문자열이면 `true`입니다."],
    answer: `function solution(a, b) {
  // 길이가 다르면 글자 구성이 같을 수 없다.
  if (a.length !== b.length) return false;
  // 글자 → 남은 개수
  const counts = new Map();
  // a의 글자로 세어 올린다.
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  // b의 글자로 세어 내린다.
  for (const ch of b) {
    const left = counts.get(ch) ?? 0;
    // 남은 것이 없는데 또 나왔다면 a보다 많이 쓴 글자다.
    if (left === 0) return false;
    counts.set(ch, left - 1);
  }
  return true;
}`,
    reference: `function solution(a, b) {
  return [...a].sort().join("") === [...b].sort().join("");
}`,
    approach:
      "두 묶음의 구성이 같은지 물으면 '세어 올리고 세어 내리기'를 씁니다. 정렬해 비교할 수도 있지만 세는 쪽이 더 빠릅니다.",
    keyIdea: "길이가 같을 때, 세어 내리다 모자라는 글자가 없으면 구성이 같습니다.",
    time: "O(n)",
    space: "O(1)",
    note: "글자를 한 번씩 세고, 영문 소문자는 26가지뿐이라 Map의 크기는 일정합니다.",
    pitfalls: [
      "길이를 먼저 비교하지 않아 `a`와 `aa`를 같다고 합니다.",
      "쓰인 글자의 종류만 비교하고 개수를 보지 않습니다.",
    ],
  },
  {
    slug: "needle-distance",
    title: "바늘이 떠난 거리",
    tags: ["문자열", "시뮬레이션"],
    summary: "이동 기록을 따라간 뒤 처음 자리에서 얼마나 떨어졌는지 구합니다.",
    story:
      "자수 바늘이 격자 위를 한 칸씩 움직입니다. `U`는 위, `D`는 아래, `L`은 왼쪽, `R`은 오른쪽입니다.\n\n기록을 모두 따라간 뒤, 바늘이 처음 자리에서 **가로로 떨어진 칸 수와 세로로 떨어진 칸 수의 합**을 돌려주세요.",
    inputs: ["`moves`: `U`, `D`, `L`, `R`로 된 문자열 (길이 0 이상 100,000 이하)"],
    output: "가로 거리 + 세로 거리",
    params: "moves",
    fallback: "-1",
    examples: [c(["UURD"], 2), c(["LR"], 0)],
    hidden: [
      c([""], 0),
      c(["UUUU"], 4),
      c(["ULDR"], 0),
      c(["LLD"], 3),
      c(["RRRUUL"], 4),
      c(["UD".repeat(10_000)], 0),
    ],
    reread:
      "움직인 **횟수**가 아니라 마지막 자리와 처음 자리 사이의 거리입니다. 갔다가 돌아오면 0입니다.",
    trace:
      "`UURD`: 위로 2, 오른쪽으로 1, 아래로 1. 마지막 자리는 가로 1, 세로 1입니다. 합은 2입니다.",
    plan: "가로 위치 x와 세로 위치 y를 0에서 시작해 글자마다 1씩 올리거나 내립니다. 끝난 뒤 `Math.abs(x) + Math.abs(y)`를 돌려줍니다.",
    edges: ["왼쪽·아래로 가면 음수가 됩니다. 절댓값으로 거리를 잽니다.", "빈 기록이면 0입니다."],
    answer: `function solution(moves) {
  // 처음 자리를 (0, 0)으로 둔다.
  let x = 0;
  let y = 0;
  for (const move of moves) {
    if (move === "U") y++;
    else if (move === "D") y--;
    else if (move === "R") x++;
    else x--; // 남은 경우는 L뿐이다.
  }
  // 음수일 수 있으므로 절댓값으로 떨어진 칸 수를 구한다.
  return Math.abs(x) + Math.abs(y);
}`,
    reference: `function solution(moves) {
  const count = (ch) => moves.split(ch).length - 1;
  return Math.abs(count("U") - count("D")) + Math.abs(count("R") - count("L"));
}`,
    approach:
      "기록을 그대로 따라가며 상태(위치)를 바꾸는 '시뮬레이션'입니다. 상태를 어떤 변수로 나타낼지 먼저 정합니다.",
    keyIdea: "위치를 좌표 두 개(x, y)로 나타내면 네 방향이 더하기·빼기 한 번이 됩니다.",
    time: "O(n)",
    space: "O(1)",
    note: "기록 n글자를 한 번씩 따라갑니다.",
    pitfalls: ["움직인 횟수(문자열 길이)를 돌려줍니다.", "절댓값을 쓰지 않아 음수가 나옵니다."],
  },
  {
    slug: "merge-bundles",
    title: "정렬된 두 묶음 합치기",
    tags: ["투 포인터", "정렬"],
    summary: "길이순으로 정렬된 두 묶음을 정렬된 한 묶음으로 합칩니다.",
    story:
      "길이순으로 가지런히 놓인 실 묶음 두 개가 있습니다. 둘을 합쳐서도 **길이순**이 되게 놓으려고 합니다.\n\n합친 결과를 오름차순 배열로 돌려주세요.",
    inputs: ["`a`, `b`: 오름차순으로 정렬된 정수 배열 (각각 0개 이상 100,000개 이하)"],
    output: "두 배열의 값을 모두 담은 오름차순 배열",
    params: "a, b",
    fallback: "[0]",
    examples: [
      c(
        [
          [1, 4, 6],
          [2, 3, 7],
        ],
        [1, 2, 3, 4, 6, 7],
      ),
      c([[], [1]], [1]),
    ],
    hidden: [
      c([[], []], []),
      c([[1, 1], [1]], [1, 1, 1]),
      c([[5], [1, 2, 3]], [1, 2, 3, 5]),
      c(
        [
          [1, 2, 3],
          [4, 5],
        ],
        [1, 2, 3, 4, 5],
      ),
      c(
        [
          [2, 4],
          [1, 3, 5, 7],
        ],
        [1, 2, 3, 4, 5, 7],
      ),
    ],
    reread:
      "두 배열이 **이미 정렬되어 있다**는 것이 열쇠입니다. 이 성질을 쓰면 다시 정렬하지 않아도 됩니다.",
    trace:
      "`[1, 4, 6]`과 `[2, 3, 7]`의 맨 앞을 비교합니다. 1과 2 중 1을 꺼냅니다. 4와 2 중 2, 4와 3 중 3, 4와 7 중 4, 6과 7 중 6을 꺼내고, 남은 7을 붙입니다.",
    plan: "두 묶음의 맨 앞만 비교해 작은 쪽을 꺼내 결과에 붙입니다. 한쪽이 다 떨어지면 다른 쪽의 남은 것을 그대로 붙입니다.",
    edges: [
      "한쪽이 먼저 끝나면 다른 쪽의 나머지를 모두 붙입니다.",
      "같은 값은 어느 쪽을 먼저 꺼내도 됩니다.",
    ],
    answer: `function solution(a, b) {
  const merged = [];
  // i는 a에서, j는 b에서 다음에 꺼낼 자리
  let i = 0;
  let j = 0;
  // 두 묶음 모두 남아 있는 동안 작은 쪽을 꺼낸다.
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) merged.push(a[i++]); // a[i]를 넣고 i를 1 올린다.
    else merged.push(b[j++]);
  }
  // 한쪽이 끝났다. 남은 쪽을 그대로 붙인다(둘 중 하나는 빈 반복이다).
  while (i < a.length) merged.push(a[i++]);
  while (j < b.length) merged.push(b[j++]);
  return merged;
}`,
    reference: `function solution(a, b) {
  return [...a, ...b].sort((x, y) => x - y);
}`,
    approach:
      "이미 정렬된 두 배열은 맨 앞끼리만 비교하면 됩니다. 병합 정렬의 '합치기' 단계가 바로 이 모양입니다.",
    keyIdea: "두 배열에 자리(i, j)를 하나씩 두고, 작은 쪽의 자리만 앞으로 옮깁니다.",
    time: "O(n + m)",
    space: "O(n + m)",
    note: "두 배열의 값을 한 번씩만 꺼냅니다. 다시 정렬하는 것(n log n)보다 빠릅니다.",
    pitfalls: [
      "한쪽이 끝난 뒤 남은 값을 붙이지 않습니다.",
      "`shift()`로 앞에서 꺼내 매번 배열 전체를 당깁니다.",
    ],
  },
  {
    slug: "longest-same-color",
    title: "같은 색이 가장 길게 이어진 곳",
    tags: ["배열", "구현"],
    summary: "같은 값이 가장 길게 이어진 구간의 길이를 구합니다.",
    story:
      "구슬을 꿴 줄에서 같은 색이 **연달아** 가장 길게 이어진 곳을 찾아 장식을 달려고 합니다.\n\n같은 색이 이어진 구간 가운데 가장 긴 것의 길이를 돌려주세요.",
    inputs: ["`beads`: 색 이름 배열 (0개 이상 100,000개 이하)"],
    output: "가장 긴 같은 색 구간의 길이. 구슬이 없으면 0",
    params: "beads",
    fallback: "-1",
    examples: [c([["r", "r", "b", "b", "b", "r"]], 3), c([["a"]], 1)],
    hidden: [
      c([[]], 0),
      c([["a", "b", "a", "b"]], 1),
      c([["x", "x", "x", "x"]], 4),
      c([["a", "a", "b", "a", "a", "a"]], 3),
      c([["p", "q", "q"]], 2),
    ],
    reread: "전체에서 가장 많은 색이 아니라 **끊기지 않고 이어진** 길이입니다.",
    trace: "`[a, a, b, a, a, a]`에서 이어진 길이는 2, 1, 3입니다. 가장 긴 것은 3입니다.",
    plan: "'지금 이어지고 있는 길이'를 들고 다닙니다. 앞 구슬과 같으면 1을 더하고, 다르면 1로 되돌립니다. 그때마다 최댓값과 견줍니다.",
    edges: ["가장 긴 구간이 맨 끝에 있어도 놓치지 않습니다.", "구슬이 없으면 0입니다."],
    answer: `function solution(beads) {
  let longest = 0;
  // 지금 이어지고 있는 길이
  let run = 0;
  for (let i = 0; i < beads.length; i++) {
    // 앞 구슬과 같으면 이어 가고, 처음이거나 다르면 1부터 다시 센다.
    run = i > 0 && beads[i] === beads[i - 1] ? run + 1 : 1;
    // 구슬마다 최댓값을 고쳐 두면 마지막 구간도 빠지지 않는다.
    if (run > longest) longest = run;
  }
  return longest;
}`,
    reference: `function solution(beads) {
  let longest = 0;
  for (let i = 0; i < beads.length; ) {
    let j = i;
    while (j < beads.length && beads[j] === beads[i]) j++;
    longest = Math.max(longest, j - i);
    i = j;
  }
  return longest;
}`,
    approach:
      "'이어진 길이'는 앞 값과 같으면 늘고 다르면 끊깁니다. 이 상태 하나만 들고 한 번 훑습니다.",
    keyIdea:
      "최댓값을 구간이 끝날 때가 아니라 **매번** 고치면 마지막 구간 처리가 따로 필요 없습니다.",
    time: "O(n)",
    space: "O(1)",
    note: "구슬 n개를 한 번씩 봅니다.",
    pitfalls: [
      "구간이 끊길 때만 최댓값을 고쳐 마지막 구간을 놓칩니다.",
      "색마다 전체 개수를 셉니다.",
    ],
  },
  {
    slug: "missing-spool",
    title: "빠진 실패 번호",
    tags: ["수학", "배열"],
    summary: "1부터 n까지에서 하나만 빠진 번호를 찾습니다.",
    story:
      "실패에 1번부터 `n`번까지 번호가 붙어 있었는데, 정리해 보니 **하나가 없습니다**. 남은 실패의 번호가 섞인 순서로 주어집니다.\n\n없어진 실패의 번호를 돌려주세요.",
    inputs: [
      "`spools`: 남은 실패 번호 배열 (길이 n − 1, 1부터 n까지에서 하나가 빠짐)",
      "`n`: 원래 실패 수 (1 이상 100,000 이하)",
    ],
    output: "빠진 번호",
    params: "spools, n",
    fallback: "0",
    examples: [c([[3, 1, 4], 4], 2), c([[1], 2], 2)],
    hidden: [
      c([[], 1], 1),
      c([[2, 3], 3], 1),
      c([[1, 2, 3, 4], 5], 5),
      c([[5, 3, 1, 2], 5], 4),
      c([[2], 2], 1),
    ],
    reread:
      "1부터 n까지 모두 있어야 하는데 하나만 없습니다. 섞여 있어도 **합**은 순서와 상관없습니다.",
    trace:
      "n = 4이면 1 + 2 + 3 + 4 = 10이어야 합니다. `[3, 1, 4]`의 합은 8이므로 빠진 번호는 10 − 8 = 2입니다.",
    plan: "1부터 n까지의 합은 `n × (n + 1) / 2`입니다. 여기서 남은 번호의 합을 빼면 빠진 번호가 남습니다. 정렬도 Set도 필요 없습니다.",
    edges: ["n이 1이면 배열이 비어 있고 답은 1입니다.", "빠진 번호가 1이나 n일 수 있습니다."],
    answer: `function solution(spools, n) {
  // 1부터 n까지의 합. 1+2+...+n = n(n+1)/2
  const full = (n * (n + 1)) / 2;
  let sum = 0;
  for (const spool of spools) sum += spool;
  // 있어야 할 합에서 실제 합을 빼면 빠진 번호가 남는다.
  return full - sum;
}`,
    reference: `function solution(spools, n) {
  const have = new Set(spools);
  for (let number = 1; number <= n; number++) {
    if (!have.has(number)) return number;
  }
  return -1;
}`,
    approach:
      "'하나만 빠졌다'는 조건을 수식으로 바꾸는 문제입니다. 있어야 할 합과 실제 합의 차이가 곧 답입니다.",
    keyIdea: "1부터 n까지의 합 공식 `n(n + 1) / 2`를 씁니다.",
    time: "O(n)",
    space: "O(1)",
    note: "번호를 한 번씩 더하고 변수만 씁니다.",
    pitfalls: ["정렬한 뒤 찾느라 O(n log n)을 씁니다.", "합 공식을 `n(n − 1) / 2`로 잘못 씁니다."],
  },
  {
    slug: "shift-label",
    title: "이름표 밀어 적기",
    tags: ["문자열", "나머지"],
    summary: "알파벳을 k칸씩 밀어 적어 간단한 암호를 만듭니다.",
    story:
      "비밀 주문의 이름표는 글자를 알파벳 순서로 `k`칸씩 **뒤로 밀어** 적습니다. `z` 다음은 다시 `a`입니다. 공백은 그대로 둡니다.\n\n밀어 적은 문자열을 돌려주세요.",
    inputs: [
      "`label`: 영문 소문자와 공백으로 된 문자열 (길이 0 이상 10,000 이하)",
      "`k`: 미는 칸 수 (0 이상 1,000 이하)",
    ],
    output: "글자마다 `k`칸 민 문자열",
    params: "label, k",
    fallback: '"?"',
    examples: [c(["abc", 1], "bcd"), c(["xyz", 3], "abc")],
    hidden: [
      c(["", 5], ""),
      c(["a b", 25], "z a"),
      c(["silk", 26], "silk"),
      c(["loom", 0], "loom"),
      c(["az", 27], "ba"),
    ],
    reread:
      "글자를 숫자(a = 0, …, z = 25)로 바꿔 `k`를 더하고, 26을 넘으면 처음으로 돌아갑니다. 공백은 건드리지 않습니다.",
    trace:
      "`xyz`를 3칸 밀면 x(23) → 26 → 0(a), y(24) → 27 → 1(b), z(25) → 28 → 2(c)입니다. `abc`입니다.",
    plan: "`charCodeAt`으로 글자의 번호를 얻어 `a`의 번호(97)를 빼면 0~25가 됩니다. `k`를 더하고 `% 26`으로 한 바퀴를 돌린 뒤, 다시 97을 더해 `String.fromCharCode`로 글자로 바꿉니다.",
    edges: ["`k`가 26 이상이어도 나머지만큼만 밀립니다.", "공백은 그대로 둡니다."],
    answer: `function solution(label, k) {
  // "a"의 글자 번호(97)
  const base = "a".charCodeAt(0);
  let out = "";
  for (const ch of label) {
    if (ch === " ") {
      // 공백은 밀지 않는다.
      out += ch;
      continue;
    }
    // 글자를 0~25로 바꾸고, k를 더한 뒤 26으로 나눈 나머지로 한 바퀴를 돌린다.
    const moved = (ch.charCodeAt(0) - base + k) % 26;
    // 다시 글자로 바꾼다.
    out += String.fromCharCode(base + moved);
  }
  return out;
}`,
    reference: `function solution(label, k) {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  return label.replace(/[a-z]/g, (ch) => letters[(letters.indexOf(ch) + k) % 26]);
}`,
    approach:
      "글자를 숫자로 바꿔 계산하고 다시 글자로 되돌리는 문제입니다. '끝에서 처음으로'는 역시 나머지 연산입니다.",
    keyIdea: "`(번호 + k) % 26`으로 z 다음이 a가 됩니다.",
    time: "O(n)",
    space: "O(n)",
    note: "글자 n개를 한 번씩 바꿉니다.",
    pitfalls: ["`% 26`을 빼먹어 z 뒤에 이상한 기호가 나옵니다.", "공백까지 밀어 버립니다."],
  },
  {
    slug: "pattern-bits",
    title: "무늬 번호를 이진수로",
    tags: ["수학", "진법"],
    summary: "십진수를 이진수 문자열로 바꿉니다.",
    story:
      "자동 직조기는 무늬 번호를 **이진수**로 읽습니다. 올린 실은 `1`, 내린 실은 `0`입니다.\n\n무늬 번호를 이진수 문자열로 바꿔 돌려주세요. 내장 함수 `toString(2)` 없이 직접 구해 봅니다.",
    inputs: ["`pattern`: 무늬 번호 (0 이상 1,000,000,000 이하의 정수)"],
    output: "이진수 문자열(앞에 불필요한 0 없음). 0은 `0`",
    params: "pattern",
    fallback: '""',
    examples: [c([5], "101"), c([8], "1000")],
    hidden: [
      c([0], "0"),
      c([1], "1"),
      c([255], "11111111"),
      c([6], "110"),
      c([1024], "10000000000"),
    ],
    reread:
      "2로 나눈 **나머지**가 이진수의 끝자리입니다. 몫으로 같은 일을 되풀이하면 뒤에서부터 한 자리씩 나옵니다.",
    trace: "5 ÷ 2 = 2 … 1, 2 ÷ 2 = 1 … 0, 1 ÷ 2 = 0 … 1. 나머지를 **거꾸로** 읽으면 `101`입니다.",
    plan: "나머지를 얻을 때마다 문자열의 **앞에** 붙이면 따로 뒤집지 않아도 됩니다. 0은 반복문이 돌지 않으므로 따로 처리합니다.",
    edges: ["0은 `0`입니다(빈 문자열이 아님).", "나머지는 뒤에서부터 나오므로 앞에 붙입니다."],
    answer: `function solution(pattern) {
  // 0은 아래 반복문이 한 번도 돌지 않으므로 먼저 답한다.
  if (pattern === 0) return "0";
  let bits = "";
  let rest = pattern;
  while (rest > 0) {
    // 2로 나눈 나머지가 지금의 끝자리다. 앞에 붙여 나간다.
    bits = (rest % 2) + bits;
    // 끝자리를 떼어 낸다.
    rest = Math.floor(rest / 2);
  }
  return bits;
}`,
    reference: `function solution(pattern) {
  return pattern.toString(2);
}`,
    approach: "자릿수 합 문제에서 10으로 나누던 것을 2로 나누면 이진수가 됩니다. 같은 뼈대입니다.",
    keyIdea: "`% 2`로 끝자리를 얻고 `Math.floor(/ 2)`로 끝자리를 뗍니다.",
    time: "O(log n)",
    space: "O(log n)",
    note: "2로 나눌 때마다 숫자가 절반이 되므로 자릿수만큼만 반복합니다.",
    pitfalls: ["0에서 빈 문자열을 돌려줍니다.", "나머지를 뒤에 붙여 거꾸로 된 이진수를 만듭니다."],
  },
  {
    slug: "stock-days",
    title: "실이 모자라는 날",
    tags: ["시뮬레이션", "배열"],
    summary: "날마다 실을 쓰다가 처음으로 모자라는 날을 찾습니다.",
    story:
      "창고에 실이 `stock`만큼 있습니다. 날마다 쓸 양이 정해져 있고, 창고에 남은 양이 그날 쓸 양보다 **적으면** 그날은 작업을 하지 못합니다.\n\n처음으로 작업을 하지 못하는 날이 **며칠째(1부터)** 인지 돌려주세요. 끝까지 모자라지 않으면 `-1`을 돌려줍니다.",
    inputs: [
      "`stock`: 처음 가진 양 (0 이상 1,000,000,000 이하)",
      "`uses`: 날마다 쓸 양 배열 (0개 이상 100,000개 이하, 각 값은 1 이상 10,000 이하)",
    ],
    output: "처음으로 모자라는 날(1부터). 없으면 -1",
    params: "stock, uses",
    fallback: "0",
    examples: [c([10, [3, 4, 5]], 3), c([5, [5]], -1)],
    hidden: [
      c([0, [1]], 1),
      c([0, []], -1),
      c([10, [1, 2, 3, 4]], -1),
      c([10, [1, 2, 3, 5]], 4),
      c([3, [4, 1]], 1),
    ],
    reread: "남은 양이 쓸 양과 **같으면** 작업할 수 있습니다. 날짜는 1부터 셉니다(자리 번호 + 1).",
    trace:
      "10에서 시작합니다. 1일째 3을 써 7, 2일째 4를 써 3. 3일째에는 5가 필요한데 3뿐이므로 답은 3입니다.",
    plan: "남은 양을 변수로 두고 날마다 확인합니다. 모자라면 그날을 돌려주고, 아니면 쓴 만큼 줄입니다. 끝까지 가면 -1입니다.",
    edges: ["딱 맞게 다 쓰는 날은 모자란 날이 아닙니다.", "날짜는 1부터입니다."],
    answer: `function solution(stock, uses) {
  // 창고에 남은 양
  let left = stock;
  for (let day = 0; day < uses.length; day++) {
    // 쓸 양보다 적게 남았다면 이날 작업을 못 한다. 날짜는 1부터 센다.
    if (left < uses[day]) return day + 1;
    // 쓴 만큼 줄인다.
    left -= uses[day];
  }
  // 끝까지 모자라지 않았다.
  return -1;
}`,
    reference: `function solution(stock, uses) {
  let used = 0;
  const day = uses.findIndex((use) => (used += use) > stock);
  return day === -1 ? -1 : day + 1;
}`,
    approach: "날마다 상태(남은 양)를 바꿔 가며 조건이 처음 깨지는 때를 찾는 시뮬레이션입니다.",
    keyIdea:
      "'확인 → 쓰기' 순서를 지킵니다. 쓰고 나서 음수인지 보는 것과 결과는 같지만, 순서를 정해 두면 실수가 줄어듭니다.",
    time: "O(n)",
    space: "O(1)",
    note: "날 수 n만큼 한 번씩 확인합니다.",
    pitfalls: [
      "`<=`로 비교해 딱 맞게 쓰는 날을 모자란 날로 칩니다.",
      "자리 번호(0부터)를 그대로 돌려줍니다.",
    ],
  },
  {
    slug: "window-total",
    title: "이어진 k가닥의 가장 큰 합",
    tags: ["슬라이딩 윈도우", "배열"],
    summary: "이웃한 k개의 합 가운데 가장 큰 값을 구합니다.",
    story:
      "실이 한 줄로 걸려 있습니다. **이웃한 `k`가닥**을 한꺼번에 집어 가장 길게 쓰려고 합니다.\n\n이웃한 `k`가닥의 길이 합 가운데 가장 큰 값을 돌려주세요.",
    inputs: [
      "`lengths`: 실 길이 배열 (1개 이상 100,000개 이하, 각 값은 1 이상 10,000 이하)",
      "`k`: 집을 가닥 수 (1 이상, 배열 길이 이하)",
    ],
    output: "이웃한 `k`개의 합의 최댓값",
    params: "lengths, k",
    fallback: "0",
    examples: [c([[1, 5, 2, 8, 3], 2], 11), c([[4, 4, 4], 3], 12)],
    hidden: [
      c([[7], 1], 7),
      c([[1, 2, 3, 4], 1], 4),
      c([[5, 1, 1, 5], 2], 6),
      c([[9, 1, 1, 1, 9], 4], 12),
      c([[3, 8, 1, 2, 9, 4], 3], 15),
      c([longOnes, 5_000], 5_000),
    ],
    reread: "길이가 `k`로 **고정된 창**을 왼쪽에서 오른쪽으로 한 칸씩 밀며 합을 봅니다.",
    trace:
      "`[1, 5, 2, 8, 3]`, k = 2의 창은 (1, 5) = 6, (5, 2) = 7, (2, 8) = 10, (8, 3) = 11입니다. 가장 큰 값은 11입니다. 6에서 7로 갈 때는 1이 빠지고 2가 들어왔으므로 6 − 1 + 2로 구할 수 있습니다.",
    plan: "창을 한 칸 밀면 **왼쪽 값 하나가 빠지고 오른쪽 값 하나가 들어옵니다**. 합을 처음부터 다시 구하지 않고 그 차이만 고치면 창마다 계산 한 번으로 끝납니다. 이것이 슬라이딩 윈도우입니다.",
    edges: [
      "`k`가 배열 길이와 같으면 창은 하나뿐입니다.",
      "첫 창의 합을 최댓값의 처음 값으로 씁니다.",
    ],
    answer: `function solution(lengths, k) {
  // 첫 창(0번부터 k-1번까지)의 합
  let sum = 0;
  for (let i = 0; i < k; i++) sum += lengths[i];
  let best = sum;
  // 창을 한 칸씩 오른쪽으로 민다. i는 새로 들어오는 자리다.
  for (let i = k; i < lengths.length; i++) {
    // 새 값을 더하고, 창에서 빠지는 값(i - k번)을 뺀다.
    sum += lengths[i] - lengths[i - k];
    if (sum > best) best = sum;
  }
  return best;
}`,
    reference: `function solution(lengths, k) {
  const prefix = [0];
  for (const length of lengths) prefix.push(prefix[prefix.length - 1] + length);
  let best = 0;
  for (let end = k; end <= lengths.length; end++) best = Math.max(best, prefix[end] - prefix[end - k]);
  return best;
}`,
    approach:
      "창마다 합을 새로 구하면 O(n × k)입니다. 이웃한 두 창은 양 끝 값 하나씩만 다르다는 점을 써서 O(n)으로 줄입니다.",
    keyIdea: "창을 밀 때 `들어온 값 − 나간 값`만 더합니다.",
    time: "O(n)",
    space: "O(1)",
    note: "첫 창에 k번, 그 뒤로는 창마다 계산 한 번입니다.",
    pitfalls: [
      "창마다 합을 처음부터 구해 큰 입력에서 느려집니다.",
      "빠지는 값의 자리를 `i - k + 1`로 잘못 씁니다.",
    ],
  },
]);
