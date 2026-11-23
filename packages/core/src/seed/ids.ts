import { createHash } from "node:crypto";

/**
 * 시드 행의 id. 이름에서 UUID(버전 5 모양)를 만들어, 서버리스 인스턴스마다 따로 시드한 메모리 DB도
 * 같은 행에 같은 id를 갖게 한다. 그래서 한 인스턴스가 낸 로그인 토큰과 `/company/<id>` 같은 주소가
 * 다른 인스턴스에서도 같은 사용자·코딩 테스트를 가리킨다.
 */
export function seedId(name: string): string {
  const bytes = createHash("sha1").update(`unravel-seed:${name}`).digest().subarray(0, 16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
