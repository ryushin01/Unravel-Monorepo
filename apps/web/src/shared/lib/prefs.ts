import Cookies from "js-cookie";

// 브라우저에만 두는 작은 설정. 비밀이 아니므로 js-cookie로 읽고 쓴다(1년, 이 사이트에서만).

const EDITOR_FONT = "unravel_editor_font";
export const EDITOR_FONT_SIZES = [13, 14, 16, 18] as const;

export function readEditorFont(): number {
  const value = Number(Cookies.get(EDITOR_FONT));
  return EDITOR_FONT_SIZES.find((size) => size === value) ?? 14;
}

export function writeEditorFont(size: number) {
  Cookies.set(EDITOR_FONT, String(size), { expires: 365, sameSite: "lax", path: "/" });
}

/** 문제별 작성 중인 코드와 펼친 해설 단계는 localStorage에 둔다(쿠키 크기 제한). */
export function readDraft(key: string): string | null {
  try {
    return window.localStorage.getItem(`unravel:draft:${key}`);
  } catch {
    return null;
  }
}

export function writeDraft(key: string, code: string) {
  try {
    window.localStorage.setItem(`unravel:draft:${key}`, code);
  } catch {
    // 저장소를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 저장하지 않는다.
  }
}

export function readNumber(key: string): number {
  try {
    return Number(window.localStorage.getItem(`unravel:${key}`)) || 0;
  } catch {
    return 0;
  }
}

export function writeNumber(key: string, value: number) {
  try {
    window.localStorage.setItem(`unravel:${key}`, String(value));
  } catch {
    // 위와 같음
  }
}
