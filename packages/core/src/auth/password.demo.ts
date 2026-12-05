// 정적 데모(브라우저) 빌드에서 password.ts 대신 쓰인다(next.config의 turbopack.resolveExtensions).
// 데이터가 모두 방문자 브라우저 안(IndexedDB)에만 있으므로 Web Crypto SHA-256으로 충분하다. 서버 빌드는 scrypt를 그대로 쓴다.

const encoder = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes));
}

async function digest(password: string, salt: string): Promise<string> {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(`${salt}:${password}`));
  return toBase64(new Uint8Array(hash));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = toBase64(crypto.getRandomValues(new Uint8Array(16)));
  return ["sha256", salt, await digest(password, salt)].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, key] = stored.split("$");
  if (scheme !== "sha256" || !salt || !key) return false;
  return (await digest(password, salt)) === key;
}
