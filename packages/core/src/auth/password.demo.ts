// 정적 데모(브라우저) 빌드에서 password.ts 대신 연결되는 파일입니다(next.config의 turbopack.resolveExtensions).
// 데이터가 모두 방문자 브라우저 안(IndexedDB)에만 있어 지킬 비밀이 없으므로 Web Crypto의 SHA-256으로 충분합니다. 서버 빌드는 scrypt를 그대로 씁니다.

// 글자를 바이트로 바꾸는 도구입니다.
const encoder = new TextEncoder();

// 바이트를 base64 글자로 바꿉니다(저장하기 쉬운 글자 형식).
function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

// 소금(salt)과 비밀번호를 이어 SHA-256으로 해시합니다.
async function digest(password: string, salt: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(`${salt}:${password}`));
  return toBase64(new Uint8Array(hash));
}

// 비밀번호를 저장할 글자로 바꿉니다. "방식$소금$해시" 모양입니다.
export async function hashPassword(password: string): Promise<string> {
  // 소금은 매번 새로 만드는 무작위 값입니다. 같은 비밀번호라도 저장되는 글자가 달라집니다.
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
  return ["sha256", salt, await digest(password, salt)].join("$");
}

// 입력한 비밀번호가 저장된 글자와 맞는지 확인합니다.
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, key] = stored.split("$");
  // 방식이 다르거나 조각이 빠졌으면 틀린 것으로 봅니다.
  if (scheme !== "sha256" || !salt || !key) return false;
  return (await digest(password, salt)) === key;
}
