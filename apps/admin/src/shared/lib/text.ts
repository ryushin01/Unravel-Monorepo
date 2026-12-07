// 글자를 나누는 작은 순수 함수들입니다.
// 낱말 하나의 모양입니다: 글자, 문장 안에서의 시작 위치, 몇 번째 낱말인지.
export type Word = { word: string; at: number; order: number };

// 문장을 공백으로 나눠 낱말마다 시작 위치와 순번을 붙입니다.
// 시작 위치는 같은 낱말이 되풀이돼도 서로 다르므로 React의 key로 쓰기 좋습니다.
export function splitWords(text: string): Word[] {
  // 지금 낱말이 문장의 몇 번째 글자에서 시작하는지입니다.
  let offset = 0;
  return text.split(" ").map((word, order) => {
    const item = { word, at: offset, order };
    // 낱말 길이와 공백 한 칸만큼 다음 시작 위치를 옮깁니다.
    offset += word.length + 1;
    return item;
  });
}

// "a, b, , c"처럼 구분자로 이은 글을, 앞뒤 공백을 떼고 빈 것을 뺀 목록으로 바꿉니다.
export function splitList(text: string, separator: string): string[] {
  // filter(Boolean)은 빈 글자("")처럼 "거짓으로 보는 값"을 걸러 냅니다.
  return text
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
}
