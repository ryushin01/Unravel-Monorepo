/** 낱말 하나: 글자, 문장 안에서의 시작 위치(겹치지 않는 키로 씀), 몇 번째 낱말인지 */
export type Word = { word: string; at: number; order: number };

/** 문장을 공백으로 나눠 낱말마다 시작 위치와 순번을 붙인다. 같은 낱말이 되풀이돼도 시작 위치는 서로 다르다. */
export function splitWords(text: string): Word[] {
  let offset = 0;
  return text.split(" ").map((word, order) => {
    const item = { word, at: offset, order };
    offset += word.length + 1;
    return item;
  });
}

/** "a, b, , c"처럼 구분자로 이은 글을 앞뒤 공백을 떼고 빈 것을 뺀 목록으로 바꾼다. */
export function splitList(text: string, separator: string): string[] {
  return text
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}
