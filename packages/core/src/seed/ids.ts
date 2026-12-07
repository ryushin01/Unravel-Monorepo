// 시드 데이터의 id를 만드는 파일입니다.
import { createHash } from "node:crypto";

// 이름에서 UUID(버전 5 모양)를 만듭니다. 같은 이름이면 언제나 같은 id가 나옵니다.
// 서버리스는 인스턴스마다 메모리 DB를 따로 시드하는데, id가 같아야 한 인스턴스가 낸 로그인 토큰과 /company/<id> 같은 주소가 다른 인스턴스에서도 같은 사용자·코딩 테스트를 가리킵니다.
export function seedId(name: string): string {
  // 이름을 SHA-1로 해시하고 앞 16바이트만 씁니다.
  const bytes = createHash("sha1").update(`unravel-seed:${name}`).digest().subarray(0, 16);
  // UUID 규칙에 맞게 버전(5)과 변형 표시 비트를 넣습니다. & 는 비트를 지우고 | 는 비트를 켭니다.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  // 16바이트를 8-4-4-4-12 모양의 글자로 적습니다.
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
