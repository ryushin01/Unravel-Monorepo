// E2E가 띄우는 서버 네 개의 포트와 주소를 한곳에서 정합니다.
// 기본은 3410~3413이고, 다른 세션·프로젝트와 겹치면 E2E_PORT로 첫 포트만 바꿉니다(나머지는 이어지는 번호).
const base = Number(process.env.E2E_PORT ?? 3410);

export const PORTS = {
  web: base,
  admin: base + 1,
  // 아래 둘은 데이터 원본(API·DB)에 닿지 않는 서버로, 메모리 시드 대체와 안내를 검사합니다.
  webFallback: base + 2,
  adminFallback: base + 3,
};

export const WEB = `http://localhost:${PORTS.web}`;
export const ADMIN = `http://localhost:${PORTS.admin}`;
export const WEB_FALLBACK = `http://localhost:${PORTS.webFallback}`;
export const ADMIN_FALLBACK = `http://localhost:${PORTS.adminFallback}`;
