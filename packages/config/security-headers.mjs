// 웹·백오피스가 함께 쓰는 보안 헤더. next.config의 headers()에서 쓴다.
//
// script-src에 'unsafe-inline'이 남는 이유: nonce 방식은 모든 페이지를 동적으로 렌더링해야 해서
// Cache Components('use cache')의 정적 껍데기와 함께 쓸 수 없다. 외부 스크립트·프레임 삽입·base·form 변조를 막는다.
// 채점 워커(/judge/worker.js)는 사용자 코드를 실행하려고 'unsafe-eval'이 필요하므로 이 헤더에서 빼고,
// 워커 응답에 네트워크를 모두 막는 따로 된 CSP를 붙인다(judgeWorkerHeaders).

export function securityHeaders() {
  const dev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ];
}

/** 채점 워커를 뺀 모든 경로. 두 CSP가 함께 붙으면 둘 다 적용되어 워커가 코드를 실행하지 못한다. */
export const PAGE_HEADER_SOURCE = "/((?!judge/worker\\.js).*)";
