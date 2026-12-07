// 평문 한 줄 안의 백틱 구간(`이름`)을 <code>로 바꿔 줍니다.
// 흔한 실수·복잡도 설명은 마크다운이 아니라 글자 그대로 저장하는 칸인데, 코드 이름을 백틱으로 적은 경우가 많습니다.
// 마크다운 파이프라인(서버 전용)을 거치지 않고도 코드처럼 보이게 하는 가장 작은 변환입니다.
import type { ReactNode } from "react";

export function inlineCode(text: string): ReactNode {
  // 백틱으로 나누면 짝수 번째 조각은 일반 글자, 홀수 번째 조각은 백틱 안쪽입니다.
  const parts = text.split("`");
  // 백틱이 없거나 짝이 맞지 않으면(조각 수가 짝수) 어디가 코드인지 알 수 없으므로 글자 그대로 돌려줍니다.
  if (parts.length < 3 || parts.length % 2 === 0) return text;
  // 조각이 원문의 몇 번째 글자에서 시작하는지입니다. 같은 이름이 두 번 나와도 겹치지 않아 key로 씁니다.
  let offset = 0;
  return parts.map((part, order) => {
    const at = offset;
    // 조각 길이와 백틱 한 글자만큼 다음 시작 위치를 옮깁니다.
    offset += part.length + 1;
    return order % 2 === 1 ? <code key={at}>{part}</code> : part;
  });
}
