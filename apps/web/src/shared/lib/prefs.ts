// 브라우저에만 두는 작은 설정입니다(편집기 글자 크기, 작성 중인 코드, 펼친 해설 단계).
// 비밀이 아니라서 서버에 보내지 않고 쿠키·localStorage에 둡니다.
// js-cookie는 document.cookie 문자열을 직접 다루지 않아도 되게 해 주는 작은 라이브러리입니다.
import Cookies from "js-cookie";

// 글자 크기를 담는 쿠키 이름입니다.
const EDITOR_FONT = "unravel_editor_font";
// 고를 수 있는 글자 크기입니다. as const를 붙이면 "숫자 배열"이 아니라 "13·14·16·18만 든 배열"로 타입이 좁아집니다.
export const EDITOR_FONT_SIZES = [13, 14, 16, 18] as const;

// 저장해 둔 글자 크기를 읽습니다.
export function readEditorFont(): number {
  // 쿠키 값은 문자열이라 숫자로 바꿉니다. 쿠키가 없으면 NaN이 됩니다.
  const value = Number(Cookies.get(EDITOR_FONT));
  // 허용한 크기 가운데 하나일 때만 쓰고, 아니면(없거나 누가 고쳤거나) 기본값 14를 씁니다.
  return EDITOR_FONT_SIZES.find((size) => size === value) ?? 14;
}

// 글자 크기를 쿠키에 적습니다. 1년 동안, 이 사이트 안에서만 씁니다.
export function writeEditorFont(size: number) {
  Cookies.set(EDITOR_FONT, String(size), { expires: 365, sameSite: "lax", path: "/" });
}

// 문제별 작성 중인 코드를 읽습니다. 쿠키는 4KB쯤이 한도라 긴 코드는 localStorage에 둡니다.
export function readDraft(key: string): string | null {
  // 사생활 보호 모드처럼 저장소를 못 쓰는 환경에서는 localStorage에 닿기만 해도 오류가 납니다. 그래서 try로 감쌉니다.
  try {
    return window.localStorage.getItem(`unravel:draft:${key}`);
  } catch {
    // 읽지 못하면 "저장된 것이 없다"고 답합니다.
    return null;
  }
}

// 작성 중인 코드를 적습니다.
export function writeDraft(key: string, code: string) {
  try {
    window.localStorage.setItem(`unravel:draft:${key}`, code);
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 조용히 넘어갑니다. 저장만 안 될 뿐 문제는 풀 수 있어야 합니다.
  }
}

// 숫자 하나를 읽습니다(펼친 해설 단계 수 등). 없거나 숫자가 아니면 0입니다.
export function readNumber(key: string): number {
  try {
    // Number(null)은 0, Number("abc")는 NaN입니다. || 0으로 NaN도 0으로 바꿉니다.
    return Number(window.localStorage.getItem(`unravel:${key}`)) || 0;
  } catch {
    return 0;
  }
}

// 숫자 하나를 적습니다.
export function writeNumber(key: string, value: number) {
  try {
    window.localStorage.setItem(`unravel:${key}`, String(value));
  } catch {
    // 위와 같은 까닭으로 조용히 넘어갑니다.
  }
}
