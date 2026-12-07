const UUID_SHAPE = /^[0-9a-f-]{36}$/i;

/** 주소로 들어온 id가 UUID 모양인지 본다. 아니면 DB에 묻기 전에 "없음"으로 답해 형 변환 오류를 막는다. */
export function isUuid(value: string): boolean {
  return UUID_SHAPE.test(value);
}
