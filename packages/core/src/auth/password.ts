// 비밀번호를 안전하게 저장하고 확인하는 파일입니다(서버 전용, Node의 crypto).
// 비밀번호는 절대 그대로 저장하지 않습니다. 되돌릴 수 없는 해시로 바꿔 저장하고, 확인할 때는 같은 방법으로 다시 계산해 견줍니다.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// 만들어 낼 키의 길이(바이트)입니다.
const KEY_LENGTH = 32;

// scrypt로 비밀번호에서 키를 만듭니다. scrypt는 일부러 느리고 메모리를 많이 쓰게 만든 알고리즘이라, 훔친 해시로 비밀번호를 찍어 맞히기 어렵습니다.
function derive(password: string, salt: Buffer): Promise<Buffer> {
  // Node의 scrypt는 콜백 방식이라 Promise로 감싸 await로 쓸 수 있게 합니다.
  return new Promise((resolve, reject) => {
    // N·r·p는 계산 비용을 정하는 값입니다(널리 쓰는 권장값).
    scrypt(password, salt, KEY_LENGTH, { N: 16_384, r: 8, p: 1 }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

// 비밀번호를 저장할 글자로 바꿉니다. "scrypt$소금$키" 모양입니다.
export async function hashPassword(password: string): Promise<string> {
  // 소금은 계정마다 다른 무작위 값입니다. 같은 비밀번호를 쓰는 두 사람의 해시가 달라집니다.
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return ["scrypt", salt.toString("base64"), key.toString("base64")].join("$");
}

// 입력한 비밀번호가 저장된 글자와 맞는지 확인합니다.
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltText, keyText] = stored.split("$");
  // 방식이 다르거나 조각이 빠졌으면 틀린 것으로 봅니다.
  if (scheme !== "scrypt" || !saltText || !keyText) return false;
  const expected = Buffer.from(keyText, "base64");
  // 저장된 소금으로 같은 계산을 다시 합니다.
  const actual = await derive(password, Buffer.from(saltText, "base64"));
  // timingSafeEqual은 어디서 틀렸는지와 상관없이 같은 시간이 걸리는 비교입니다. 걸린 시간으로 값을 추측하는 공격을 막습니다.
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
