// Lv.1 입문 문제 20개입니다. 반복문·조건문·배열·문자열의 기본기를 다룹니다.
// Unravel이 직접 만든 원본 문제입니다. 다른 사이트의 문제·문구·예시를 옮겨 오지 않았습니다.
// 기대값은 손으로 적었고, level-1.test.ts가 기준 풀이·모범 답안·해설 코드로 모두 다시 확인합니다.
// 문제 하나의 모양(ProblemDraft)과 펼치는 방법은 shared.ts에 설명해 두었습니다.
import { buildProblems, c } from "./shared";

export const level1Problems = buildProblems(1, [
  {
    slug: "thread-total",
    title: "남은 실 모두 더하기",
    tags: ["배열", "반복문"],
    summary: "선반에 남은 실의 길이를 모두 더합니다.",
    story:
      "공방 문을 닫기 전에 선반에 남은 실을 셉니다. 실마다 길이(cm)가 적혀 있습니다.\n\n남은 실의 길이를 **모두 더한 값**을 돌려주는 `solution` 함수를 완성하세요.",
    inputs: ["`lengths`: 실 길이 배열 (0개 이상 1,000개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "모든 길이의 합. 실이 하나도 없으면 0입니다.",
    params: "lengths",
    fallback: "-1",
    examples: [c([[3, 5, 2]], 10), c([[7]], 7)],
    hidden: [
      c([[]], 0),
      c([[10000, 10000]], 20000),
      c([[1, 1, 1, 1, 1]], 5),
      c([[4, 6]], 10),
      c([[9, 8, 7, 6]], 30),
    ],
    reread:
      "배열에 든 숫자를 전부 더하면 됩니다. 조건이 없으니 건너뛸 값도 없습니다. 눈여겨볼 곳은 **빈 배열**입니다. 더할 것이 없으면 0이어야 합니다.",
    trace:
      "`[3, 5, 2]`를 왼쪽부터 봅니다. 합계는 0에서 시작해 3 → 8 → 10으로 자랍니다. 마지막 값 10이 답입니다.",
    plan: "합계를 담을 변수 하나를 0으로 두고, 배열을 처음부터 끝까지 한 번 돌며 더합니다. 정렬도, 다른 배열도 필요 없습니다.",
    edges: [
      "빈 배열이면 반복문이 한 번도 돌지 않아 처음 값 0이 그대로 나옵니다.",
      "합계를 0이 아닌 값으로 시작하지 않았는지 확인합니다.",
    ],
    answer: `function solution(lengths) {
  // 합계는 0에서 시작한다. 더할 것이 없으면 이 값이 그대로 답이 된다.
  let total = 0;
  // 실을 하나씩 꺼내 합계에 더한다.
  for (const length of lengths) {
    total += length;
  }
  return total;
}`,
    reference: `function solution(lengths) {
  return lengths.reduce((sum, length) => sum + length, 0);
}`,
    approach:
      "값을 하나씩 꺼내 한 변수에 쌓아 가는 '누적' 문제입니다. 반복문의 가장 기본이 되는 모양이라, 뒤에 나오는 평균·개수 세기 문제도 모두 여기서 출발합니다.",
    keyIdea: "합계 변수의 **처음 값이 0**이어야 빈 배열에서도 맞는 답이 나옵니다.",
    time: "O(n)",
    space: "O(1)",
    note: "실 n개를 한 번씩만 보고, 합계 변수 하나만 씁니다.",
    pitfalls: [
      "reduce에 처음 값을 주지 않아 빈 배열에서 오류가 납니다.",
      "합계 변수를 반복문 안에서 선언해 매번 0으로 되돌립니다.",
    ],
  },
  {
    slug: "longest-thread",
    title: "가장 긴 실의 자리",
    tags: ["배열", "최댓값"],
    summary: "가장 긴 실이 몇 번째 칸에 있는지 찾습니다.",
    story:
      "실이 한 줄로 걸려 있습니다. 가장 긴 실을 꺼내려고 합니다.\n\n가장 긴 실이 걸린 **자리 번호(0부터 셈)** 를 돌려주세요. 가장 긴 실이 여러 개면 **가장 앞**의 자리를 돌려줍니다.",
    inputs: ["`lengths`: 실 길이 배열 (1개 이상 1,000개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "가장 긴 실의 자리 번호(0부터)",
    params: "lengths",
    fallback: "-1",
    examples: [c([[4, 9, 2]], 1), c([[5, 5, 1]], 0)],
    hidden: [
      c([[1]], 0),
      c([[1, 2, 3, 4]], 3),
      c([[9, 1, 9]], 0),
      c([[2, 7, 7, 3]], 1),
      c([[10, 9, 8]], 0),
    ],
    reread:
      "돌려줄 것은 길이가 아니라 **자리 번호**입니다. 그리고 같은 길이가 여럿이면 앞쪽을 골라야 합니다.",
    trace:
      "`[5, 5, 1]`에서 0번 칸의 5를 가장 긴 것으로 기억합니다. 1번 칸도 5지만 '더 길지' 않으므로 바꾸지 않습니다. 답은 0입니다.",
    plan: "지금까지 본 것 가운데 가장 긴 실의 자리를 기억해 두고, 더 긴 실을 만날 때만 바꿉니다. `>`로 비교하면 같은 길이에서는 바뀌지 않아 앞자리가 남습니다.",
    edges: [
      "`>=`로 비교하면 같은 길이일 때 뒤쪽 자리로 바뀝니다.",
      "실이 하나뿐이면 답은 0입니다.",
    ],
    answer: `function solution(lengths) {
  // 가장 긴 실의 자리. 처음에는 0번 칸이라고 가정한다.
  let best = 0;
  // 1번 칸부터 비교한다.
  for (let i = 1; i < lengths.length; i++) {
    // 더 길 때만 바꾼다. 같으면 앞자리를 그대로 둔다.
    if (lengths[i] > lengths[best]) best = i;
  }
  return best;
}`,
    reference: `function solution(lengths) {
  return lengths.indexOf(Math.max(...lengths));
}`,
    approach:
      "최댓값 찾기에 '자리 기억'을 더한 문제입니다. 값 대신 자리 번호를 들고 다니면, 값은 언제든 `lengths[best]`로 다시 꺼낼 수 있습니다.",
    keyIdea: "'더 길 때만' 바꾸면(`>`) 같은 길이 중 가장 앞이 자연스럽게 남습니다.",
    time: "O(n)",
    space: "O(1)",
    note: "배열을 한 번만 훑고, 자리 번호 하나만 기억합니다.",
    pitfalls: [
      "길이를 돌려줍니다. 문제는 자리 번호를 묻습니다.",
      "`>=`로 비교해 같은 길이 가운데 마지막 자리를 돌려줍니다.",
    ],
  },
  {
    slug: "even-rows",
    title: "짝수 땀 줄 세기",
    tags: ["배열", "조건문"],
    summary: "땀 수가 짝수인 줄이 몇 줄인지 셉니다.",
    story:
      "뜨개 도안의 줄마다 땀 수가 적혀 있습니다. 땀 수가 **짝수**인 줄만 무늬를 넣을 수 있습니다.\n\n무늬를 넣을 수 있는 줄이 몇 줄인지 돌려주세요.",
    inputs: ["`rows`: 줄마다의 땀 수 배열 (0개 이상 1,000개 이하, 각 값은 0 이상 10,000 이하)"],
    output: "땀 수가 짝수인 줄의 수",
    params: "rows",
    fallback: "-1",
    examples: [c([[2, 5, 8, 11]], 2), c([[1, 3]], 0)],
    hidden: [
      c([[]], 0),
      c([[0]], 1),
      c([[4, 4, 4]], 3),
      c([[7, 10, 13, 16, 19]], 2),
      c([[100, 101]], 1),
    ],
    reread:
      "더하는 것이 아니라 **세는** 문제입니다. 짝수는 2로 나눈 나머지가 0인 수이고, 0도 짝수입니다.",
    trace: "`[2, 5, 8, 11]`에서 2와 8이 짝수입니다. 세면 2줄입니다.",
    plan: "개수를 담을 변수를 0으로 두고, 줄마다 `% 2 === 0`인지 확인해 맞으면 1을 더합니다.",
    edges: ["0은 짝수입니다. 빼먹지 않습니다.", "빈 배열이면 0입니다."],
    answer: `function solution(rows) {
  // 짝수인 줄의 수
  let count = 0;
  for (const stitches of rows) {
    // %는 나머지 연산자다. 2로 나눈 나머지가 0이면 짝수다.
    if (stitches % 2 === 0) count++;
  }
  return count;
}`,
    reference: `function solution(rows) {
  return rows.filter((stitches) => stitches % 2 === 0).length;
}`,
    approach:
      "조건에 맞는 것만 세는 '거르고 세기' 문제입니다. 합계 문제와 뼈대는 같고, 더하는 값이 길이가 아니라 1이라는 점만 다릅니다.",
    keyIdea: "나머지 연산 `% 2`로 짝수·홀수를 가릅니다.",
    time: "O(n)",
    space: "O(1)",
    note: "줄 n개를 한 번씩 보고, 개수 변수 하나만 씁니다.",
    pitfalls: ["0을 짝수로 세지 않습니다.", "개수가 아니라 땀 수의 합을 돌려줍니다."],
  },
  {
    slug: "reverse-ribbon",
    title: "리본 뒤집어 읽기",
    tags: ["문자열"],
    summary: "리본에 적힌 글자를 뒤에서부터 읽습니다.",
    story:
      "리본에 글자가 한 줄로 수놓여 있습니다. 리본을 뒤집어 걸면 글자가 거꾸로 읽힙니다.\n\n글자 순서를 **뒤집은 문자열**을 돌려주세요.",
    inputs: ["`ribbon`: 영문자로 된 문자열 (길이 0 이상 1,000 이하)"],
    output: "글자 순서를 뒤집은 문자열",
    params: "ribbon",
    fallback: "ribbon",
    examples: [c(["abc"], "cba"), c(["ribbon"], "nobbir")],
    hidden: [
      c([""], ""),
      c(["a"], "a"),
      c(["aab"], "baa"),
      c(["RGB"], "BGR"),
      c(["thread"], "daerht"),
    ],
    reread:
      "마지막 글자가 맨 앞에, 첫 글자가 맨 뒤에 옵니다. 빈 문자열은 뒤집어도 빈 문자열입니다.",
    trace: "`abc`를 뒤에서부터 읽으면 c, b, a 순서입니다. 이어 붙이면 `cba`입니다.",
    plan: "빈 문자열에서 시작해, 원래 문자열의 **끝에서부터** 한 글자씩 붙여 나갑니다.",
    edges: [
      "빈 문자열이면 반복문이 돌지 않고 빈 문자열이 나옵니다.",
      "글자가 하나면 그대로입니다.",
    ],
    answer: `function solution(ribbon) {
  // 뒤집은 결과를 여기에 쌓는다.
  let reversed = "";
  // 마지막 자리(length - 1)에서 시작해 0번까지 거꾸로 내려온다.
  for (let i = ribbon.length - 1; i >= 0; i--) {
    reversed += ribbon[i];
  }
  return reversed;
}`,
    reference: `function solution(ribbon) {
  return [...ribbon].reverse().join("");
}`,
    approach:
      "자리 번호를 거꾸로 세는 반복문 연습입니다. 마지막 자리는 `length`가 아니라 `length - 1`이라는 점이 요점입니다.",
    keyIdea: "반복문의 시작값·끝 조건·증감을 모두 거꾸로 적습니다(`i = length - 1; i >= 0; i--`).",
    time: "O(n)",
    space: "O(n)",
    note: "글자 n개를 한 번씩 읽고, 같은 길이의 새 문자열을 만듭니다.",
    pitfalls: [
      "`i = ribbon.length`에서 시작해 없는 자리(undefined)를 붙입니다.",
      "끝 조건을 `i > 0`으로 써서 첫 글자를 빠뜨립니다.",
    ],
  },
  {
    slug: "knot-marks",
    title: "매듭 표시 세기",
    tags: ["문자열", "반복문"],
    summary: "실을 적은 문자열에서 특정 표시가 몇 번 나오는지 셉니다.",
    story:
      "실 한 가닥을 문자열로 적었습니다. 글자 하나하나가 실의 한 마디이고, 매듭이 있는 마디에는 표시 글자가 적혀 있습니다.\n\n문자열 `thread`에서 글자 `mark`가 **몇 번** 나오는지 돌려주세요.",
    inputs: ["`thread`: 문자열 (길이 0 이상 1,000 이하)", "`mark`: 찾을 글자 (길이 1)"],
    output: "`mark`가 나온 횟수",
    params: "thread, mark",
    fallback: "0",
    examples: [c(["--o-o", "o"], 2), c(["---", "o"], 0)],
    hidden: [
      c(["", "o"], 0),
      c(["ooo", "o"], 3),
      c(["xoxox", "x"], 3),
      c(["abc", "c"], 1),
      c(["-o-", "-"], 2),
    ],
    reread: "문자열을 한 글자씩 보면서 `mark`와 **같은 글자**를 셉니다.",
    trace: "`--o-o`에서 `o`는 2번 자리와 4번 자리에 있습니다. 2번 나옵니다.",
    plan: "문자열도 배열처럼 `for...of`로 한 글자씩 꺼낼 수 있습니다. 같으면 개수를 1 올립니다.",
    edges: ["빈 문자열이면 0입니다.", "찾는 글자가 한 번도 없으면 0입니다."],
    answer: `function solution(thread, mark) {
  let count = 0;
  // 문자열을 for...of로 돌면 글자가 하나씩 나온다.
  for (const piece of thread) {
    // ===는 값과 타입이 모두 같은지 본다.
    if (piece === mark) count++;
  }
  return count;
}`,
    reference: `function solution(thread, mark) {
  return thread.split(mark).length - 1;
}`,
    approach:
      "문자열을 '글자의 배열'처럼 다루는 문제입니다. 배열에서 조건에 맞는 값을 세던 방법이 그대로 통합니다.",
    keyIdea: "문자열은 `for...of`로 한 글자씩 꺼낼 수 있습니다.",
    time: "O(n)",
    space: "O(1)",
    note: "글자 n개를 한 번씩 비교합니다.",
    pitfalls: [
      "`==`와 `===`를 섞어 씁니다. 항상 `===`를 씁니다.",
      "빈 문자열에서 -1을 돌려줍니다.",
    ],
  },
  {
    slug: "needle-size",
    title: "바늘 굵기 고르기",
    tags: ["조건문"],
    summary: "실 굵기에 맞는 바늘 이름을 고릅니다.",
    story:
      "실 굵기(mm)에 따라 쓰는 바늘이 다릅니다.\n\n- 굵기가 2 이하이면 `가는 바늘`\n- 2보다 크고 5 이하이면 `보통 바늘`\n- 5보다 크면 `굵은 바늘`\n\n실 굵기를 받아 알맞은 바늘 이름을 돌려주세요.",
    inputs: ["`width`: 실 굵기 (1 이상 100 이하의 정수)"],
    output: "`가는 바늘`, `보통 바늘`, `굵은 바늘` 가운데 하나",
    params: "width",
    fallback: '""',
    examples: [c([1], "가는 바늘"), c([6], "굵은 바늘")],
    hidden: [
      c([2], "가는 바늘"),
      c([3], "보통 바늘"),
      c([5], "보통 바늘"),
      c([10], "굵은 바늘"),
      c([4], "보통 바늘"),
    ],
    reread: "경계가 두 곳(2와 5)입니다. '이하'이므로 2는 가는 바늘, 5는 보통 바늘에 들어갑니다.",
    trace:
      "굵기 5는 2 이하가 아니고, 5 이하이므로 `보통 바늘`입니다. 굵기 6은 둘 다 아니므로 `굵은 바늘`입니다.",
    plan: "작은 경계부터 차례로 `if`로 확인합니다. 앞 조건에서 걸러졌으면 뒤 조건은 '그보다 크다'는 것을 이미 알고 있으므로 다시 적지 않아도 됩니다.",
    edges: [
      "경계값 2와 5가 어느 쪽에 들어가는지 확인합니다.",
      "문자열의 띄어쓰기까지 똑같아야 합니다.",
    ],
    answer: `function solution(width) {
  // 가장 작은 경계부터 확인한다.
  if (width <= 2) return "가는 바늘";
  // 여기까지 왔다면 이미 2보다 크다. 5 이하인지만 보면 된다.
  if (width <= 5) return "보통 바늘";
  // 두 조건에 모두 걸리지 않았으니 5보다 크다.
  return "굵은 바늘";
}`,
    reference: `function solution(width) {
  return width > 5 ? "굵은 바늘" : width > 2 ? "보통 바늘" : "가는 바늘";
}`,
    approach:
      "구간에 따라 다른 값을 돌려주는 조건문 문제입니다. `return`으로 일찍 끝내면 `else`를 겹겹이 쓰지 않아도 됩니다.",
    keyIdea: "작은 경계부터 확인하면 뒤 조건에서 앞 조건을 다시 적을 필요가 없습니다.",
    time: "O(1)",
    space: "O(1)",
    note: "비교를 많아야 두 번 합니다. 입력 크기와 상관없습니다.",
    pitfalls: [
      "`<`로 비교해 경계값(2, 5)을 한 단계 위로 보냅니다.",
      "돌려주는 문자열의 띄어쓰기를 다르게 적습니다.",
    ],
  },
  {
    slug: "stripe-pattern",
    title: "줄무늬 이어 짜기",
    tags: ["문자열", "나머지"],
    summary: "색 순서를 되풀이해 정해진 길이의 줄무늬를 만듭니다.",
    story:
      "줄무늬 목도리를 짭니다. 색 순서 `colors`를 처음부터 끝까지 쓰고 나면 다시 처음 색으로 돌아가 되풀이합니다.\n\n모두 `n`줄을 짰을 때의 색 순서를 문자열로 돌려주세요.",
    inputs: [
      "`colors`: 색을 한 글자씩 적은 문자열 (길이 1 이상 20 이하)",
      "`n`: 짤 줄 수 (0 이상 1,000 이하)",
    ],
    output: "길이 `n`의 문자열",
    params: "colors, n",
    fallback: '"-"',
    examples: [c(["RB", 5], "RBRBR"), c(["abc", 2], "ab")],
    hidden: [
      c(["x", 3], "xxx"),
      c(["ab", 0], ""),
      c(["abc", 3], "abc"),
      c(["abc", 7], "abcabca"),
      c(["ro", 1], "r"),
    ],
    reread: "색이 모자라면 처음으로 돌아가고, 남으면 앞에서부터 `n`개만 씁니다.",
    trace:
      "`RB`로 5줄을 짜면 0번 줄 R, 1번 줄 B, 2번 줄은 다시 R입니다. 줄 번호를 색 수 2로 나눈 나머지가 0, 1, 0, 1, 0이므로 `RBRBR`입니다.",
    plan: "i번째 줄의 색은 `colors[i % colors.length]`입니다. 나머지 연산은 숫자를 0부터 (길이 − 1)까지로 되돌려 주므로 '한 바퀴 돌아 처음으로'를 한 줄로 적을 수 있습니다.",
    edges: ["`n`이 0이면 빈 문자열입니다.", "`n`이 색 수보다 작으면 앞부분만 씁니다."],
    answer: `function solution(colors, n) {
  let scarf = "";
  for (let i = 0; i < n; i++) {
    // i를 색 수로 나눈 나머지는 0, 1, ..., 길이-1을 되풀이한다.
    scarf += colors[i % colors.length];
  }
  return scarf;
}`,
    reference: `function solution(colors, n) {
  return colors.repeat(Math.ceil(n / colors.length)).slice(0, n);
}`,
    approach:
      "'끝까지 가면 처음으로 돌아간다'는 규칙은 나머지 연산으로 적습니다. 요일, 시계, 돌아가며 차례 정하기에 모두 쓰이는 모양입니다.",
    keyIdea: "`i % 길이`는 언제나 0 이상 (길이 − 1) 이하입니다.",
    time: "O(n)",
    space: "O(n)",
    note: "줄 n개마다 글자 하나를 붙입니다.",
    pitfalls: [
      "색 수로 나누어떨어질 때만 맞는 코드를 씁니다(`repeat`만 쓰고 자르지 않음).",
      "`n`이 0일 때 색 하나를 돌려줍니다.",
    ],
  },
  {
    slug: "button-rows",
    title: "단추 줄 맞추기",
    tags: ["수학", "나눗셈"],
    summary: "단추를 한 줄에 정해진 수만큼 달 때 꽉 찬 줄 수와 남는 단추 수를 구합니다.",
    story:
      "단추 `buttons`개를 한 줄에 `perRow`개씩 답니다.\n\n**꽉 찬 줄 수**와 **남는 단추 수**를 차례로 담은 배열을 돌려주세요.",
    inputs: [
      "`buttons`: 단추 수 (0 이상 1,000,000 이하)",
      "`perRow`: 한 줄에 다는 수 (1 이상 1,000 이하)",
    ],
    output: "`[꽉 찬 줄 수, 남는 단추 수]`",
    params: "buttons, perRow",
    fallback: "[]",
    examples: [c([17, 5], [3, 2]), c([10, 5], [2, 0])],
    hidden: [
      c([0, 3], [0, 0]),
      c([2, 7], [0, 2]),
      c([9, 1], [9, 0]),
      c([100, 7], [14, 2]),
      c([7, 7], [1, 0]),
    ],
    reread: "나눗셈의 **몫**이 줄 수, **나머지**가 남는 단추입니다.",
    trace: "17 ÷ 5는 몫 3, 나머지 2입니다. `[3, 2]`를 돌려줍니다.",
    plan: "JavaScript의 `/`는 소수점까지 계산하므로 몫은 `Math.floor`로 내림합니다. 나머지는 `%`입니다.",
    edges: [
      "단추가 한 줄을 채우지 못하면 줄 수는 0이고 전부 남습니다.",
      "나누어떨어지면 남는 수는 0입니다.",
    ],
    answer: `function solution(buttons, perRow) {
  // 17 / 5는 3.4다. Math.floor로 소수점을 버려 몫 3을 얻는다.
  const fullRows = Math.floor(buttons / perRow);
  // 나머지 연산자로 남는 단추를 구한다.
  const left = buttons % perRow;
  return [fullRows, left];
}`,
    reference: `function solution(buttons, perRow) {
  const left = buttons % perRow;
  return [(buttons - left) / perRow, left];
}`,
    approach: "몫과 나머지를 구하는 문제입니다. 두 값을 한꺼번에 돌려줄 때는 배열에 담습니다.",
    keyIdea: "정수 나눗셈의 몫은 `Math.floor(a / b)`, 나머지는 `a % b`입니다.",
    time: "O(1)",
    space: "O(1)",
    note: "계산 두 번이면 끝납니다.",
    pitfalls: [
      "`buttons / perRow`를 그대로 돌려줘 3.4 같은 소수가 나옵니다.",
      "배열의 순서를 `[남는 수, 줄 수]`로 뒤집습니다.",
    ],
  },
  {
    slug: "dye-average",
    title: "염색 물 온도 평균",
    tags: ["배열", "수학"],
    summary: "잰 온도들의 평균을 소수점 아래를 버려 구합니다.",
    story:
      "염색 통의 물 온도를 여러 번 쟀습니다.\n\n잰 값의 **평균**을 구해 소수점 아래를 버린 정수로 돌려주세요. 한 번도 재지 않았다면 0을 돌려줍니다.",
    inputs: ["`temps`: 잰 온도 배열 (0개 이상 1,000개 이하, 각 값은 0 이상 100 이하의 정수)"],
    output: "평균의 소수점 아래를 버린 값. 빈 배열이면 0",
    params: "temps",
    fallback: "-1",
    examples: [c([[60, 70, 80]], 70), c([[61, 62]], 61)],
    hidden: [
      c([[]], 0),
      c([[90]], 90),
      c([[1, 2, 2]], 1),
      c([[100, 0]], 50),
      c([[55, 56, 57, 58]], 56),
    ],
    reread: "평균은 합 ÷ 개수입니다. 개수가 0이면 0으로 나누게 되므로 **따로** 처리해야 합니다.",
    trace: "`[61, 62]`의 합은 123, 개수는 2입니다. 123 ÷ 2 = 61.5에서 소수점을 버리면 61입니다.",
    plan: "먼저 빈 배열인지 확인해 0을 돌려줍니다. 아니면 합을 구해 개수로 나누고 `Math.floor`로 내림합니다.",
    edges: ["빈 배열에서 0 ÷ 0은 `NaN`입니다. 먼저 걸러 냅니다.", "반올림이 아니라 버림입니다."],
    answer: `function solution(temps) {
  // 재지 않았다면 나눗셈을 하지 않고 바로 0을 돌려준다.
  if (temps.length === 0) return 0;
  let sum = 0;
  for (const temp of temps) sum += temp;
  // 합을 개수로 나누고 소수점 아래를 버린다.
  return Math.floor(sum / temps.length);
}`,
    reference: `function solution(temps) {
  const sum = temps.reduce((a, b) => a + b, 0);
  return temps.length ? Math.trunc(sum / temps.length) : 0;
}`,
    approach:
      "합계 문제에 나눗셈을 한 번 더한 문제입니다. 계산보다 '나눌 수 없는 경우'를 먼저 떠올리는 습관이 요점입니다.",
    keyIdea: "0으로 나누는 경우(빈 배열)를 맨 먼저 걸러 냅니다.",
    time: "O(n)",
    space: "O(1)",
    note: "온도 n개를 한 번씩 더합니다.",
    pitfalls: ["빈 배열에서 `NaN`을 돌려줍니다.", "`Math.round`로 반올림합니다."],
  },
  {
    slug: "short-ends",
    title: "자투리 골라내기",
    tags: ["배열", "거르기"],
    summary: "기준보다 짧은 실만 순서대로 골라냅니다.",
    story:
      "길이가 `k`보다 **짧은** 실은 자투리 상자에 따로 모읍니다.\n\n자투리로 분류되는 실의 길이를 **원래 순서대로** 담은 배열을 돌려주세요.",
    inputs: [
      "`lengths`: 실 길이 배열 (0개 이상 100개 이하, 각 값은 1 이상 1,000 이하)",
      "`k`: 기준 길이 (1 이상 1,000 이하)",
    ],
    output: "`k`보다 짧은 길이만 원래 순서대로 담은 배열",
    extra:
      "### 한눈에 보기\n\n| 실 길이 | k | 자투리인가 |\n| ---: | ---: | :---: |\n| 3 | 5 | 예 |\n| 5 | 5 | 아니요(같으면 아님) |\n| 8 | 5 | 아니요 |",
    params: "lengths, k",
    fallback: "[0]",
    examples: [c([[3, 8, 5, 1], 5], [3, 1]), c([[9, 9], 5], [])],
    hidden: [
      c([[], 3], []),
      c([[5], 5], []),
      c([[4], 5], [4]),
      c([[1, 2, 3], 10], [1, 2, 3]),
      c([[7, 2, 7, 2], 3], [2, 2]),
    ],
    reread:
      "'짧은'은 `k` **미만**입니다. 길이가 정확히 `k`인 실은 자투리가 아닙니다. 순서도 바꾸면 안 됩니다.",
    trace:
      "`[3, 8, 5, 1]`, k = 5에서 3과 1만 5보다 작습니다. 5는 같으므로 빠집니다. 답은 `[3, 1]`입니다.",
    plan: "빈 배열을 하나 만들고, 조건에 맞는 값만 `push`로 뒤에 붙입니다. 앞에서부터 보므로 순서는 저절로 지켜집니다.",
    edges: ["길이가 `k`와 같은 실은 넣지 않습니다.", "하나도 없으면 빈 배열을 돌려줍니다."],
    answer: `function solution(lengths, k) {
  // 자투리를 담을 새 배열
  const ends = [];
  for (const length of lengths) {
    // k보다 짧을 때만 뒤에 붙인다. 같은 길이는 넣지 않는다.
    if (length < k) ends.push(length);
  }
  return ends;
}`,
    reference: `function solution(lengths, k) {
  return lengths.filter((length) => length < k);
}`,
    approach:
      "조건에 맞는 값만 새 배열에 옮겨 담는 '거르기'입니다. 원래 배열은 건드리지 않고 새 배열을 만드는 것이 안전합니다.",
    keyIdea: "'미만'은 `<`, '이하'는 `<=`입니다. 문제의 낱말을 연산자로 정확히 옮깁니다.",
    time: "O(n)",
    space: "O(n)",
    note: "실 n개를 한 번씩 보고, 많아야 n개를 새 배열에 담습니다.",
    pitfalls: ["`<=`로 비교해 길이가 `k`인 실까지 넣습니다.", "정렬해서 순서를 바꿉니다."],
  },
  {
    slug: "first-color",
    title: "찾는 색실의 첫 자리",
    tags: ["배열", "탐색"],
    summary: "찾는 색이 처음 나오는 자리를 돌려줍니다.",
    story:
      "색실이 한 줄로 꽂혀 있습니다. 찾는 색 `target`이 **처음 나오는 자리 번호(0부터)** 를 돌려주세요. 없으면 `-1`을 돌려줍니다.\n\n색 이름은 대소문자까지 같아야 같은 색입니다.",
    inputs: ["`colors`: 색 이름 배열 (0개 이상 1,000개 이하)", "`target`: 찾는 색 이름"],
    output: "처음 나오는 자리 번호. 없으면 -1",
    params: "colors, target",
    fallback: "0.5",
    examples: [c([["blue", "red", "red"], "red"], 1), c([["blue"], "red"], -1)],
    hidden: [
      c([[], "red"], -1),
      c([["red"], "red"], 0),
      c([["a", "b", "c"], "c"], 2),
      c([["red", "Red"], "Red"], 1),
      c([["x", "y", "x"], "x"], 0),
    ],
    reread: "같은 색이 여러 번 나와도 **처음** 자리만 필요합니다. 끝까지 없으면 -1입니다.",
    trace: "`[blue, red, red]`에서 red는 1번과 2번에 있습니다. 처음은 1입니다.",
    plan: "앞에서부터 보다가 찾으면 **그 자리에서 바로** `return`합니다. 반복문이 끝까지 돌았다면 없다는 뜻이므로 -1을 돌려줍니다.",
    edges: ["빈 배열이면 -1입니다.", "`red`와 `Red`는 다른 색입니다."],
    answer: `function solution(colors, target) {
  for (let i = 0; i < colors.length; i++) {
    // 찾자마자 자리 번호를 돌려주고 함수를 끝낸다.
    if (colors[i] === target) return i;
  }
  // 여기까지 왔다면 끝까지 없었다는 뜻이다.
  return -1;
}`,
    reference: `function solution(colors, target) {
  return colors.indexOf(target);
}`,
    approach:
      "앞에서부터 차례로 찾는 '선형 탐색'입니다. 찾는 즉시 끝내는 '이른 반환'이 요점입니다.",
    keyIdea: "반복문 안의 `return`은 함수 전체를 끝냅니다. 그래서 처음 찾은 자리가 답이 됩니다.",
    time: "O(n)",
    space: "O(1)",
    note: "가장 나쁜 경우(없거나 맨 끝) 색 n개를 모두 봅니다.",
    pitfalls: [
      "찾은 뒤에도 계속 돌아 마지막 자리를 돌려줍니다.",
      "없을 때 `undefined`나 0을 돌려줍니다.",
    ],
  },
  {
    slug: "to-millimeters",
    title: "길이 단위 바꾸기",
    tags: ["배열", "변환"],
    summary: "센티미터로 적힌 길이를 모두 밀리미터로 바꿉니다.",
    story:
      "도안에는 길이가 센티미터(cm)로 적혀 있는데, 재단기는 밀리미터(mm)만 읽습니다. 1cm는 10mm입니다.\n\n모든 길이를 밀리미터로 바꾼 **새 배열**을 돌려주세요.",
    inputs: [
      "`lengths`: 센티미터 길이 배열 (0개 이상 100개 이하, 각 값은 0 이상 1,000 이하의 정수)",
    ],
    output: "각 값에 10을 곱한 배열(순서 그대로)",
    params: "lengths",
    fallback: "lengths",
    examples: [c([[3, 12]], [30, 120]), c([[1, 2, 3]], [10, 20, 30])],
    hidden: [
      c([[]], []),
      c([[0, 5]], [0, 50]),
      c([[100]], [1000]),
      c([[7, 7]], [70, 70]),
      c([[25, 4, 9]], [250, 40, 90]),
    ],
    reread: "개수와 순서는 그대로 두고 **값만** 바꿉니다.",
    trace: "`[3, 12]`의 3은 30, 12는 120이 됩니다. `[30, 120]`입니다.",
    plan: "새 배열을 만들고 값마다 10을 곱해 `push`합니다. 이렇게 '하나를 하나로 바꾸는' 일은 `map`으로도 적을 수 있습니다.",
    edges: ["빈 배열은 빈 배열입니다.", "0은 0으로 남습니다."],
    answer: `function solution(lengths) {
  const millimeters = [];
  for (const cm of lengths) {
    // 1cm = 10mm
    millimeters.push(cm * 10);
  }
  return millimeters;
}`,
    reference: `function solution(lengths) {
  return lengths.map((cm) => cm * 10);
}`,
    approach:
      "배열의 값 하나하나를 같은 규칙으로 바꾸는 '변환'입니다. 거르기(filter)와 달리 개수가 변하지 않습니다.",
    keyIdea: "입력 배열을 고치지 않고 새 배열을 만들어 돌려줍니다.",
    time: "O(n)",
    space: "O(n)",
    note: "값 n개를 한 번씩 바꿔 새 배열에 담습니다.",
    pitfalls: [
      "`forEach` 안에서 `return`한 값이 배열에 담긴다고 생각합니다.",
      "10으로 나눕니다(단위 방향을 거꾸로).",
    ],
  },
  {
    slug: "seam-check",
    title: "솔기 간격 확인",
    tags: ["배열", "비교"],
    summary: "솔기 위치가 뒤로 갈수록 작아지지 않는지 확인합니다.",
    story:
      "재봉선 위에 찍힌 땀의 위치를 순서대로 적었습니다. 바늘이 뒤로 돌아가면 솔기가 터집니다.\n\n모든 위치가 바로 앞 위치보다 **작지 않으면** `true`, 한 번이라도 작아지면 `false`를 돌려주세요.",
    inputs: ["`marks`: 땀 위치 배열 (0개 이상 1,000개 이하, 각 값은 0 이상 10,000 이하)"],
    output: "뒤로 돌아간 적이 없으면 `true`, 있으면 `false`",
    params: "marks",
    fallback: "null",
    examples: [c([[1, 2, 2, 5]], true), c([[3, 1]], false)],
    hidden: [
      c([[]], true),
      c([[4]], true),
      c([[1, 2, 3, 2]], false),
      c([[5, 5, 5]], true),
      c([[1, 3, 2, 4]], false),
    ],
    reread:
      "**이웃한 두 값**만 비교하면 됩니다. 같은 값은 괜찮고, 작아지는 순간이 있으면 실패입니다.",
    trace: "`[1, 2, 3, 2]`에서 (1,2), (2,3)은 괜찮지만 (3,2)에서 작아집니다. `false`입니다.",
    plan: "1번 칸부터 시작해 바로 앞 칸(`i - 1`)과 비교합니다. 작아지는 곳을 찾으면 바로 `false`, 끝까지 없으면 `true`입니다.",
    edges: [
      "값이 0개나 1개면 비교할 이웃이 없으므로 `true`입니다.",
      "같은 값이 이어져도 `true`입니다.",
    ],
    answer: `function solution(marks) {
  // 0번 칸은 앞 칸이 없으므로 1번 칸부터 본다.
  for (let i = 1; i < marks.length; i++) {
    // 바로 앞보다 작아졌다면 바늘이 뒤로 간 것이다.
    if (marks[i] < marks[i - 1]) return false;
  }
  return true;
}`,
    reference: `function solution(marks) {
  return marks.every((mark, i) => i === 0 || marks[i - 1] <= mark);
}`,
    approach:
      "이웃한 값끼리 비교하는 문제입니다. '모두 만족하는가'를 묻는 문제는 **어기는 하나**를 찾는 것으로 바꿔 생각하면 쉽습니다.",
    keyIdea: "반복문을 1에서 시작하면 `i - 1`이 항상 있는 자리가 됩니다.",
    time: "O(n)",
    space: "O(1)",
    note: "이웃한 쌍 n − 1개를 한 번씩 비교합니다.",
    pitfalls: [
      "0번 칸에서 `marks[-1]`과 비교합니다.",
      "`<=`로 비교해 같은 값이 이어질 때 `false`를 돌려줍니다.",
    ],
  },
  {
    slug: "swap-spools",
    title: "실패 두 개 바꿔 꽂기",
    tags: ["배열"],
    summary: "두 자리의 실패를 서로 바꾼 새 배열을 만듭니다.",
    story:
      "실패가 한 줄로 꽂혀 있습니다. `i`번 자리와 `j`번 자리의 실패를 **서로 바꿔** 꽂은 결과를 새 배열로 돌려주세요.",
    inputs: [
      "`spools`: 실패 이름 배열 (1개 이상 100개 이하)",
      "`i`, `j`: 바꿀 두 자리 번호 (0 이상, 배열 길이 미만)",
    ],
    output: "두 자리를 바꾼 새 배열",
    params: "spools, i, j",
    fallback: "[]",
    examples: [
      c([["r", "g", "b"], 0, 2], ["b", "g", "r"]),
      c([["a", "b", "c", "d"], 1, 2], ["a", "c", "b", "d"]),
    ],
    hidden: [
      c([["x"], 0, 0], ["x"]),
      c([["a", "b"], 1, 1], ["a", "b"]),
      c([["a", "b"], 0, 1], ["b", "a"]),
      c([["p", "q", "r"], 2, 0], ["r", "q", "p"]),
      c([["k", "k", "m"], 0, 2], ["m", "k", "k"]),
    ],
    reread:
      "두 칸의 값만 맞바꾸고 나머지는 그대로입니다. `i`와 `j`가 같으면 아무것도 바뀌지 않습니다.",
    trace: "`[r, g, b]`에서 0번과 2번을 바꾸면 `[b, g, r]`입니다.",
    plan: "한쪽 값을 덮어쓰기 전에 **잠깐 다른 변수에 옮겨** 둡니다. 그렇지 않으면 덮어쓴 값이 사라집니다. 입력 배열을 고치지 않도록 먼저 복사합니다.",
    edges: ["`i`와 `j`가 같아도 오류 없이 그대로 돌려줍니다.", "입력 배열을 직접 고치지 않습니다."],
    answer: `function solution(spools, i, j) {
  // [...배열]은 같은 내용의 새 배열을 만든다. 원래 배열은 그대로 둔다.
  const swapped = [...spools];
  // i번 값을 잠깐 옮겨 둔다. 그래야 덮어써도 잃어버리지 않는다.
  const keep = swapped[i];
  swapped[i] = swapped[j];
  swapped[j] = keep;
  return swapped;
}`,
    reference: `function solution(spools, i, j) {
  return spools.map((spool, at) => (at === i ? spools[j] : at === j ? spools[i] : spool));
}`,
    approach:
      "두 값을 맞바꾸는 '교환'입니다. 정렬 알고리즘의 가장 작은 부품이므로 손에 익혀 둡니다.",
    keyIdea: "덮어쓰기 전에 한쪽 값을 임시 변수에 옮겨 둡니다.",
    time: "O(n)",
    space: "O(n)",
    note: "배열을 복사하는 데 n번, 교환은 세 번의 대입입니다.",
    pitfalls: [
      "임시 변수 없이 `a[i] = a[j]; a[j] = a[i];`로 써서 두 칸이 같은 값이 됩니다.",
      "입력 배열을 그대로 고쳐 돌려줍니다.",
    ],
  },
  {
    slug: "fringe-digits",
    title: "술 장식 자릿수 합",
    tags: ["수학", "반복문"],
    summary: "주문 번호의 각 자리 숫자를 모두 더합니다.",
    story:
      "목도리 끝에 다는 술의 가닥 수는 주문 번호의 **각 자리 숫자를 모두 더한 값**으로 정합니다.\n\n주문 번호를 받아 술의 가닥 수를 돌려주세요.",
    inputs: ["`order`: 주문 번호 (0 이상 1,000,000,000 이하의 정수)"],
    output: "각 자리 숫자의 합",
    params: "order",
    fallback: "-1",
    examples: [c([1234], 10), c([505], 10)],
    hidden: [c([0], 0), c([7], 7), c([999], 27), c([1000], 1), c([86], 14)],
    reread: "숫자를 한 자리씩 떼어 내 더합니다. 1234는 1 + 2 + 3 + 4입니다.",
    trace:
      "1234에서 `% 10`으로 끝자리 4를 얻고, 10으로 나눠 내림하면 123이 남습니다. 같은 일을 되풀이하면 3, 2, 1을 차례로 얻습니다. 합은 10입니다.",
    plan: "`n % 10`은 끝자리, `Math.floor(n / 10)`은 끝자리를 뗀 나머지입니다. 숫자가 0이 될 때까지 되풀이합니다.",
    edges: ["0은 반복문이 돌지 않아 합이 0입니다.", "가운데 0(예: 505)은 0을 더할 뿐입니다."],
    answer: `function solution(order) {
  let sum = 0;
  // 남은 숫자. 한 자리씩 떼어 내며 줄여 나간다.
  let rest = order;
  while (rest > 0) {
    // 끝자리를 더한다.
    sum += rest % 10;
    // 끝자리를 떼어 낸다.
    rest = Math.floor(rest / 10);
  }
  return sum;
}`,
    reference: `function solution(order) {
  return [...String(order)].reduce((sum, digit) => sum + Number(digit), 0);
}`,
    approach:
      "횟수가 정해지지 않은 반복은 `while`로 적습니다. '끝자리를 본다 → 끝자리를 뗀다'를 숫자가 사라질 때까지 되풀이합니다.",
    keyIdea: "`% 10`으로 끝자리를 얻고 `Math.floor(/ 10)`으로 끝자리를 뗍니다.",
    time: "O(d)",
    space: "O(1)",
    note: "d는 자릿수입니다. 자리마다 한 번씩 계산합니다.",
    pitfalls: [
      "`rest / 10`을 내림하지 않아 반복이 끝나지 않습니다.",
      "입력 매개변수를 직접 줄여 나가다 원래 값을 잃습니다.",
    ],
  },
  {
    slug: "label-initials",
    title: "이름표 머리글자",
    tags: ["문자열"],
    summary: "낱말마다 첫 글자를 따서 대문자 약어를 만듭니다.",
    story:
      "실패에 붙일 이름표가 좁아서 약어만 적습니다. 이름의 **낱말마다 첫 글자**를 따서 대문자로 이어 붙입니다.\n\n낱말은 공백 한 칸으로 나뉘어 있습니다.",
    inputs: [
      "`name`: 영문 소문자와 공백으로 된 문자열 (길이 0 이상 200 이하, 앞뒤 공백·연속 공백 없음)",
    ],
    output: "낱말 첫 글자를 대문자로 이어 붙인 문자열",
    params: "name",
    fallback: '"?"',
    examples: [c(["red silk thread"], "RST"), c(["loom"], "L")],
    hidden: [
      c([""], ""),
      c(["a b"], "AB"),
      c(["deep blue"], "DB"),
      c(["wool yarn ball of ten"], "WYBOT"),
      c(["x"], "X"),
    ],
    reread:
      "공백을 기준으로 낱말을 나누고, 낱말마다 0번 글자만 씁니다. 빈 문자열이면 낱말이 없습니다.",
    trace:
      "`red silk thread`를 나누면 red, silk, thread입니다. 첫 글자 r, s, t를 대문자로 바꿔 `RST`입니다.",
    plan: '`split(" ")`로 낱말 배열을 만들고, 낱말마다 첫 글자를 `toUpperCase()`로 바꿔 이어 붙입니다. 빈 문자열을 나누면 빈 낱말 하나가 나오므로 먼저 걸러 냅니다.',
    edges: ["빈 문자열은 빈 문자열을 돌려줍니다.", "낱말이 하나면 글자 하나입니다."],
    answer: `function solution(name) {
  // "".split(" ")는 [""]가 되어 첫 글자가 undefined다. 먼저 걸러 낸다.
  if (name === "") return "";
  let initials = "";
  // 공백을 기준으로 낱말을 나눈다.
  for (const word of name.split(" ")) {
    // 낱말의 0번 글자를 대문자로 바꿔 붙인다.
    initials += word[0].toUpperCase();
  }
  return initials;
}`,
    reference: `function solution(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}`,
    approach:
      "문자열을 낱말로 나누고(`split`), 낱말마다 같은 일을 한 뒤, 다시 이어 붙이는 흐름입니다.",
    keyIdea: "`split`으로 나눈 뒤에는 '낱말의 배열' 문제로 바뀝니다.",
    time: "O(n)",
    space: "O(n)",
    note: "글자 n개를 한 번 훑어 낱말로 나눕니다.",
    pitfalls: [
      "빈 문자열에서 `undefined.toUpperCase()` 오류가 납니다.",
      "첫 글자가 아니라 낱말 전체를 대문자로 바꿉니다.",
    ],
  },
  {
    slug: "vowel-beads",
    title: "모음 구슬 세기",
    tags: ["문자열", "조건문"],
    summary: "낱말에 모음이 몇 개 있는지 셉니다.",
    story:
      "글자 팔찌를 만듭니다. 모음(`a`, `e`, `i`, `o`, `u`) 자리에는 유리구슬을, 나머지 자리에는 나무구슬을 꿰어야 합니다.\n\n낱말을 받아 필요한 **유리구슬 수**를 돌려주세요.",
    inputs: ["`word`: 영문 소문자로 된 문자열 (길이 0 이상 1,000 이하)"],
    output: "모음의 수",
    params: "word",
    fallback: "-1",
    examples: [c(["embroidery"], 4), c(["silk"], 1)],
    hidden: [c([""], 0), c(["aeiou"], 5), c(["rhythm"], 0), c(["queue"], 4), c(["loom"], 2)],
    reread: "글자마다 다섯 모음 가운데 하나인지 확인해 셉니다.",
    trace: "`embroidery`의 모음은 e, o, i, e로 4개입니다.",
    plan: '모음을 문자열 `"aeiou"`로 모아 두고, 글자가 그 안에 들어 있는지 `includes`로 확인합니다. 조건 다섯 개를 `||`로 잇는 것보다 짧고 틀리기 어렵습니다.',
    edges: ["모음이 없으면 0입니다.", "같은 모음이 여러 번 나오면 나올 때마다 셉니다."],
    answer: `function solution(word) {
  // 모음을 한곳에 모아 둔다.
  const vowels = "aeiou";
  let count = 0;
  for (const letter of word) {
    // includes는 그 글자가 들어 있으면 true를 돌려준다.
    if (vowels.includes(letter)) count++;
  }
  return count;
}`,
    reference: `function solution(word) {
  return word.length - word.replace(/[aeiou]/g, "").length;
}`,
    approach:
      "'여러 값 가운데 하나인가'를 묻는 조건은 값들을 한곳에 모아 두고 포함 여부를 확인합니다.",
    keyIdea: '`"aeiou".includes(글자)` 한 줄이 조건 다섯 개를 대신합니다.',
    time: "O(n)",
    space: "O(1)",
    note: "글자 n개마다 모음 다섯 개와 견줍니다.",
    pitfalls: ["모음 하나(특히 `u`)를 빠뜨립니다.", "같은 모음을 한 번만 셉니다."],
  },
  {
    slug: "spool-gap",
    title: "이웃한 실패의 차이",
    tags: ["배열", "최댓값"],
    summary: "이웃한 두 값의 차이 가운데 가장 큰 것을 구합니다.",
    story:
      "선반에 실패가 한 줄로 놓여 있고, 실패마다 남은 실의 길이가 적혀 있습니다.\n\n**이웃한 두 실패**의 길이 차이 가운데 가장 큰 값을 돌려주세요. 실패가 2개보다 적으면 0입니다.",
    inputs: ["`spools`: 길이 배열 (0개 이상 1,000개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "이웃한 두 값의 차이(절댓값) 가운데 가장 큰 값",
    params: "spools",
    fallback: "-1",
    examples: [c([[3, 8, 6]], 5), c([[5]], 0)],
    hidden: [
      c([[]], 0),
      c([[1, 1, 1]], 0),
      c([[10, 1, 9]], 9),
      c([[2, 4, 8, 16]], 8),
      c([[7, 3]], 4),
    ],
    reread:
      "차이는 **절댓값**입니다. 8에서 6으로 줄어도 차이는 2입니다. 떨어져 있는 값끼리는 비교하지 않습니다.",
    trace: "`[3, 8, 6]`의 이웃 차이는 |8 − 3| = 5, |6 − 8| = 2입니다. 가장 큰 값은 5입니다.",
    plan: "1번 칸부터 앞 칸과의 차이를 `Math.abs`로 구하고, 지금까지의 최댓값보다 크면 바꿉니다. 최댓값은 0에서 시작하면 실패가 적을 때도 맞습니다.",
    edges: ["실패가 0개·1개면 0입니다.", "값이 줄어드는 구간도 절댓값으로 셉니다."],
    answer: `function solution(spools) {
  // 가장 큰 차이. 비교할 이웃이 없으면 0이 그대로 답이다.
  let widest = 0;
  for (let i = 1; i < spools.length; i++) {
    // Math.abs는 음수를 양수로 바꿔 준다.
    const gap = Math.abs(spools[i] - spools[i - 1]);
    if (gap > widest) widest = gap;
  }
  return widest;
}`,
    reference: `function solution(spools) {
  return spools.slice(1).reduce((best, length, i) => Math.max(best, Math.abs(length - spools[i])), 0);
}`,
    approach:
      "이웃 비교와 최댓값 찾기를 합친 문제입니다. 두 가지 기본 모양을 한 반복문에 겹쳐 씁니다.",
    keyIdea: "차이는 `Math.abs(a - b)`로 구해 방향과 상관없이 셉니다.",
    time: "O(n)",
    space: "O(1)",
    note: "이웃한 쌍 n − 1개를 한 번씩 봅니다.",
    pitfalls: [
      "절댓값을 쓰지 않아 줄어드는 구간의 차이를 놓칩니다.",
      "가장 큰 값과 가장 작은 값의 차이를 구합니다(이웃이 아님).",
    ],
  },
  {
    slug: "skip-stitch",
    title: "몇 땀마다 표시하기",
    tags: ["반복문", "수학"],
    summary: "1부터 n까지에서 k의 배수만 차례로 모읍니다.",
    story:
      "땀에 1번부터 `n`번까지 번호가 붙어 있습니다. `k`땀마다 한 번씩 색실로 표시합니다. 곧 번호가 `k`의 배수인 땀에 표시합니다.\n\n표시할 땀 번호를 작은 것부터 담은 배열을 돌려주세요.",
    inputs: ["`n`: 마지막 땀 번호 (0 이상 1,000 이하)", "`k`: 간격 (1 이상 1,000 이하)"],
    output: "`k`의 배수인 땀 번호 배열(오름차순)",
    params: "n, k",
    fallback: "[0]",
    examples: [c([10, 3], [3, 6, 9]), c([5, 7], [])],
    hidden: [
      c([6, 2], [2, 4, 6]),
      c([1, 1], [1]),
      c([0, 4], []),
      c([20, 5], [5, 10, 15, 20]),
      c([9, 4], [4, 8]),
    ],
    reread:
      "`k`, `2k`, `3k`, …를 `n`을 넘지 않을 때까지 모읍니다. `n`이 딱 배수이면 `n`도 들어갑니다.",
    trace: "n = 10, k = 3이면 3, 6, 9까지 들어가고 12는 10을 넘으므로 멈춥니다.",
    plan: "1부터 하나씩 세며 배수인지 확인할 수도 있지만, 처음부터 `k`에서 시작해 `k`씩 건너뛰면 확인할 필요가 없습니다.",
    edges: ["`k`가 `n`보다 크면 빈 배열입니다.", "`n`이 `k`의 배수이면 `n`도 넣습니다(`<=`)."],
    answer: `function solution(n, k) {
  const marks = [];
  // k에서 시작해 k씩 늘린다. n을 넘으면 멈춘다.
  for (let stitch = k; stitch <= n; stitch += k) {
    marks.push(stitch);
  }
  return marks;
}`,
    reference: `function solution(n, k) {
  return Array.from({ length: Math.floor(n / k) }, (_, i) => (i + 1) * k);
}`,
    approach:
      "반복문의 증감은 꼭 1이 아니어도 됩니다. 필요한 값만 밟고 지나가면 조건문이 사라집니다.",
    keyIdea: "`for (x = k; x <= n; x += k)`로 배수만 건너뛰며 셉니다.",
    time: "O(n / k)",
    space: "O(n / k)",
    note: "배수의 개수만큼만 반복합니다.",
    pitfalls: ["끝 조건을 `<`로 써서 `n`이 배수일 때 빠뜨립니다.", "0부터 시작해 0을 넣습니다."],
  },
  {
    slug: "second-longest",
    title: "두 번째로 긴 실",
    tags: ["배열", "최댓값"],
    summary: "서로 다른 길이 가운데 두 번째로 긴 값을 찾습니다.",
    story:
      "가장 긴 실은 이미 예약되어 있어, 그다음으로 긴 실을 써야 합니다.\n\n**서로 다른 길이** 가운데 두 번째로 큰 값을 돌려주세요. 길이가 한 가지뿐이면 `-1`을 돌려줍니다.",
    inputs: ["`lengths`: 실 길이 배열 (1개 이상 1,000개 이하, 각 값은 1 이상 10,000 이하)"],
    output: "두 번째로 큰 서로 다른 길이. 없으면 -1",
    params: "lengths",
    fallback: "0",
    examples: [c([[4, 9, 7]], 7), c([[5, 5]], -1)],
    hidden: [
      c([[3]], -1),
      c([[1, 2, 3, 4]], 3),
      c([[9, 9, 8]], 8),
      c([[2, 1, 2, 1]], 1),
      c([[10, 7, 10, 7, 3]], 7),
    ],
    reread: "같은 길이는 한 번만 칩니다. `[9, 9, 8]`에서 두 번째는 9가 아니라 8입니다.",
    trace:
      "`[4, 9, 7]`을 차례로 봅니다. 4: 가장 긴 것 4. 9: 가장 긴 것 9, 두 번째 4. 7: 9보다 작고 4보다 크므로 두 번째가 7이 됩니다.",
    plan: "가장 긴 값과 두 번째 값을 변수 두 개로 들고 다닙니다. 더 긴 값이 나오면 지금의 1등이 2등으로 내려가고, 1등과 같은 값은 무시합니다.",
    edges: ["1등과 같은 값은 2등이 될 수 없습니다.", "길이가 한 가지뿐이면 -1입니다."],
    answer: `function solution(lengths) {
  // 가장 긴 값과 두 번째로 긴 값. -1은 "아직 없음"을 뜻한다.
  let first = -1;
  let second = -1;
  for (const length of lengths) {
    if (length > first) {
      // 새 1등이 나오면 지금까지의 1등은 2등으로 내려간다.
      second = first;
      first = length;
    } else if (length < first && length > second) {
      // 1등보다는 작고 2등보다는 크다. 1등과 같은 값은 여기에 들어오지 않는다.
      second = length;
    }
  }
  return second;
}`,
    reference: `function solution(lengths) {
  const unique = [...new Set(lengths)].sort((a, b) => b - a);
  return unique.length > 1 ? unique[1] : -1;
}`,
    approach:
      "최댓값 찾기를 한 단계 넓힌 문제입니다. 정렬해도 되지만, 변수 두 개만 들고 한 번 훑는 것으로 충분합니다.",
    keyIdea: "새 1등이 나오면 옛 1등을 2등으로 **먼저** 내린 뒤 1등을 바꿉니다.",
    time: "O(n)",
    space: "O(1)",
    note: "배열을 한 번 훑고 변수 두 개만 씁니다.",
    pitfalls: [
      "1등을 먼저 바꾸고 2등에 넣어 두 변수가 같은 값이 됩니다.",
      "같은 길이를 따로 쳐서 `[9, 9, 8]`에서 9를 돌려줍니다.",
    ],
  },
]);
