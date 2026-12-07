// 정적 데모(브라우저) 빌드에서 ids.ts 대신 연결되는 파일입니다. node:crypto 대신 @noble/hashes의 SHA-1로 서버와 똑같은 id를 만듭니다.
import { sha1 } from "@noble/hashes/legacy.js";
import { bytesToHex } from "@noble/hashes/utils.js";

// 이름에서 언제나 같은 UUID를 만듭니다.
export function seedId(name: string): string {
  // 이름을 SHA-1로 해시하고 앞 16바이트만 씁니다.
  const bytes = sha1(new TextEncoder().encode(`unravel-seed:${name}`)).subarray(0, 16);
  // UUID 규칙에 맞게 버전(5)과 변형 표시 비트를 넣습니다.
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  // 16바이트를 8-4-4-4-12 모양의 글자로 적습니다.
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
