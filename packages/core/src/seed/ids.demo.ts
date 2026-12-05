// 정적 데모(브라우저) 빌드에서 ids.ts 대신 쓰인다. node:crypto 대신 @noble/hashes의 SHA-1로 서버와 같은 id를 만든다.
import { sha1 } from "@noble/hashes/legacy";
import { bytesToHex } from "@noble/hashes/utils";

export function seedId(name: string): string {
  const bytes = sha1(new TextEncoder().encode(`unravel-seed:${name}`)).subarray(0, 16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x50;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
