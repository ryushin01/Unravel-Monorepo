// 1.6.0 문제의 큰 숨은 테스트 입력. 식으로 만들어 시드할 때마다 같은 값이 나온다.
// 기대값은 참고 풀이·모범 답안 두 구현이 같은 답을 내는 것으로 확인했고, level-*.test.ts가 다시 확인한다.
// 워커 출력은 500자까지라 큰 입력 문제는 합계·개수 같은 짧은 답을 돌려준다. 시드 크기(메모리 DB 시작 시간)를 생각해 크기를 정했다.

type Op = [string, number, number] | [string, number, number, number];

export const bigInputs = {
  compressLong: "ab".repeat(2000) + "z".repeat(3000),
  walkLong: "URDL".repeat(2500) + "U".repeat(77),
  islandsGrid: Array.from({ length: 60 }, (_, r) =>
    Array.from({ length: 60 }, (_, c) => ((r * 7 + c * 13) % 5 < 2 ? "#" : ".")).join(""),
  ),
  windowMany: Array.from({ length: 10000 }, (_, i) => ((i * 31) % 97) + 1),
  anagramMany: Array.from(
    { length: 3000 },
    (_, i) =>
      `${["loom", "mool", "spin", "pins", "knot", "tonk", "silk"][i % 7] ?? ""}${"abcdefghij".charAt(i % 10).repeat(1 + (i % 3))}`,
  ),
  subsetBig: [3, 34, 4, 12, 5, 2, 7, 8, 1, 9, 6, 11, 10, 13, 15, 14, 16, 17],
  dyeEdgesN: 2000,
  dyeEdges: Array.from({ length: 4000 }, (_, i) => [
    i % 2000,
    (i * 7 + 3 + Math.floor(i / 2000)) % 2000,
    ((i * 13) % 50) + 1,
  ]),
  chainN: 2000,
  chainEdges: Array.from({ length: 1999 * 2 }, (_, i) =>
    i < 1999 ? [i, i + 1] : [i - 1999, Math.min(1999, i - 1999 + 2)],
  ),
  catalogWords: Array.from(
    { length: 2000 },
    (_, i) => `silk${(i % 50).toString(36)}${"loom".slice(0, (i % 4) + 1)}`,
  ),
  runLong: Array.from({ length: 15000 }, (_, i) => "abcde"[Math.floor(i / 7) % ((i % 3) + 2)]).join(
    "",
  ),
  ferryPoints: Array.from({ length: 400 }, (_, i) => [(i * 37) % 1000, (i * 91) % 1000]),
  tensionArr: Array.from({ length: 3000 }, (_, i) => ((i * 7919) % 10007) + 1),
  tensionOps: Array.from<unknown, Op>({ length: 3000 }, (_, i) =>
    i % 3 === 0
      ? ["set", (i * 31) % 3000, ((i * 17) % 10000) + 1]
      : ["min", (i * 13) % 1500, 1500 + ((i * 29) % 1500)],
  ),
  motifLong: (() => {
    let seed = 7;
    return Array.from({ length: 20000 }, () => {
      seed = (seed * 48271) % 2147483647;
      return "abc"[seed % 3];
    }).join("");
  })(),
  artisanCost: Array.from({ length: 12 }, (_, r) =>
    Array.from({ length: 12 }, (_, c) => ((r * 17 + c * 29 + r * c) % 50) + 1),
  ),
  passEdges: Array.from({ length: 2500 }, (_, i) => [
    i % 1000,
    (i * 7 + 1 + Math.floor(i / 1000)) % 1000,
    ((i * 37) % 100) + 1,
  ]),
  lazyOps: Array.from<unknown, Op>({ length: 2500 }, (_, i) => {
    const a = (i * 37) % 3000;
    const b = Math.min(2999, a + ((i * 11) % 400));
    return i % 2 === 0 ? ["add", a, b, (i % 9) + 1] : ["sum", a, b];
  }),
  hullPoints: Array.from({ length: 3000 }, (_, i) => [
    ((i * 7919) % 2001) - 1000,
    ((i * 104729) % 2001) - 1000,
  ]),
  xorMany: Array.from({ length: 8000 }, (_, i) => (i * 2654435761) % 1073741824),
};
