// 주소로 들어온 id를 확인하는 작은 도우미입니다.
// UUID는 16진수와 하이픈으로 된 36자입니다.
const UUID_SHAPE = /^[0-9a-f-]{36}$/i;

// UUID 모양이 아니면 DB에 묻기 전에 "없음"으로 답합니다. 그대로 넘기면 PostgreSQL이 "uuid로 바꿀 수 없다"는 오류(500)를 냅니다.
export function isUuid(value: string): boolean {
  return UUID_SHAPE.test(value);
}
