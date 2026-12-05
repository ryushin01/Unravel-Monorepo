// 웹·백오피스가 함께 쓰는 보안 헤더. next.config의 headers()에서 쓴다.
//
// script-src에 'unsafe-inline'이 남는 이유: nonce 방식은 모든 페이지를 동적으로 렌더링해야 해서
// Cache Components('use cache')의 정적 껍데기와 함께 쓸 수 없다. 외부 스크립트·프레임 삽입·base·form 변조를 막는다.
// 채점 워커(/judge/worker.js)는 사용자 코드를 실행하려고 'unsafe-eval'이 필요하므로 이 헤더에서 빼고,
// 워커 응답에 네트워크를 모두 막는 따로 된 CSP를 붙인다(judgeWorkerHeaders).

// wasm: 정적 데모(Cloudflare Pages)만 켠다. 브라우저 안의 PGlite가 WASM을 컴파일하려면 'wasm-unsafe-eval'이 필요하다
// ('unsafe-eval'과 달리 JS 문자열 실행은 그대로 막힌다).
export function securityHeaders({ sameOriginFrames = false, wasm = false } = {}) {
  const dev = process.env.NODE_ENV === "development";
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${wasm ? " 'wasm-unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${dev ? " ws:" : ""}`,
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${sameOriginFrames ? "'self'" : "'none'"}`,
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: csp },
    { key: "X-Frame-Options", value: sameOriginFrames ? "SAMEORIGIN" : "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ];
}

/** 채점 워커를 뺀 모든 경로. 두 CSP가 함께 붙으면 둘 다 적용되어 워커가 코드를 실행하지 못한다. */
export const PAGE_HEADER_SOURCE = "/((?!judge/worker\\.js).*)";

/**
 * 웹 전용: 채점 워커와 Storybook을 뺀 모든 경로. Storybook에는 아래 STORYBOOK_HEADER_SOURCE의 헤더만 붙어야
 * 두 CSP가 겹쳐 미리보기 iframe(같은 출처)이 frame-ancestors 'none'에 막히는 일이 없다.
 */
export const WEB_PAGE_HEADER_SOURCE = "/((?!judge/worker\\.js|storybook/).*)";

/**
 * 웹에 함께 실린 Storybook(/storybook/). 사이드바(index.html)가 같은 출처의 미리보기(iframe.html)를 iframe으로
 * 띄우므로 이 경로에서만 같은 출처 프레임을 허용한다. 다른 경로와 다른 출처의 삽입은 그대로 막는다.
 */
export const STORYBOOK_HEADER_SOURCE = "/storybook/:path*";

export function storybookHeaders() {
  return securityHeaders({ sameOriginFrames: true });
}
