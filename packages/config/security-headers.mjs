// 웹과 백오피스가 함께 쓰는 보안 헤더입니다. next.config의 headers()에서 씁니다.
// CSP(Content-Security-Policy)는 "이 페이지가 무엇을 어디서 불러와도 되는지"를 브라우저에 알려 주는 헤더입니다.
//
// script-src에 'unsafe-inline'이 남아 있는 이유: nonce 방식은 모든 페이지를 요청마다 그려야 해서 Cache Components("use cache")의 정적 껍데기와 함께 쓸 수 없습니다.
// 대신 바깥 스크립트, 다른 사이트의 프레임 삽입, base·form 주소 바꾸기를 막습니다.
// 채점 워커(/judge/worker.js)는 사용자 코드를 실행하려고 'unsafe-eval'이 필요하므로 이 헤더에서 빼고, 워커 응답에는 네트워크를 모두 막는 따로 된 CSP를 붙입니다(judgeWorkerHeaders).

// sameOriginFrames: 같은 출처의 iframe을 허용할지(Storybook용). wasm: WebAssembly 컴파일을 허용할지.
// wasm은 정적 데모(Cloudflare Pages)에서만 켭니다. 브라우저 안의 PGlite가 WASM을 컴파일하려면 'wasm-unsafe-eval'이 필요합니다('unsafe-eval'과 달리 자바스크립트 글자 실행은 그대로 막힙니다).
export function securityHeaders({ sameOriginFrames = false, wasm = false } = {}) {
  // 개발 서버는 빠른 새로 고침에 eval과 웹소켓을 쓰므로 개발 중에만 풀어 줍니다.
  const dev = process.env.NODE_ENV === "development";
  const csp = [
    // 기본은 "같은 출처만"입니다. 아래 줄들이 종류별로 조금씩 풉니다.
    "default-src 'self'",
    // 스크립트는 같은 출처와 인라인만 허용합니다. 개발 중엔 eval, 정적 데모엔 WASM 컴파일을 더합니다.
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${wasm ? " 'wasm-unsafe-eval'" : ""}`,
    // 스타일은 같은 출처와 인라인(Next.js가 넣는 style)만 허용합니다.
    "style-src 'self' 'unsafe-inline'",
    // 이미지는 같은 출처와 data:·blob:만, 글꼴은 같은 출처와 data:만 허용합니다. 바깥 서버에 요청이 가지 않습니다.
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    // fetch·웹소켓은 같은 출처만 허용합니다. 개발 중엔 빠른 새로 고침용 웹소켓을 더합니다.
    `connect-src 'self'${dev ? " ws:" : ""}`,
    // Web Worker(채점 워커 등)는 같은 출처 파일만 띄울 수 있습니다.
    "worker-src 'self'",
    // 플러그인(object)은 금지, base 주소와 폼 보내는 곳은 같은 출처만 허용합니다.
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // 다른 사이트가 이 페이지를 iframe에 넣지 못하게 합니다(클릭재킹 방지).
    `frame-ancestors ${sameOriginFrames ? "'self'" : "'none'"}`,
  ].join("; ");

  return [
    // CSP와 함께 붙이는 헤더들입니다.
    { key: "Content-Security-Policy", value: csp },
    // 옛 브라우저용 프레임 금지 헤더입니다.
    { key: "X-Frame-Options", value: sameOriginFrames ? "SAMEORIGIN" : "DENY" },
    // 브라우저가 내용을 보고 파일 종류를 짐작하지 않게 합니다.
    { key: "X-Content-Type-Options", value: "nosniff" },
    // 다른 사이트로 갈 때는 주소 전체가 아니라 출처만 알려 줍니다.
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    // 카메라·마이크·위치 기능을 쓰지 않는다고 못 박습니다.
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    // 1년 동안 HTTPS로만 접속하게 합니다.
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
  ];
}

// 채점 워커를 뺀 모든 경로입니다. 두 CSP가 함께 붙으면 둘 다 적용되어 워커가 코드를 실행하지 못하므로, 워커 경로에는 이 헤더를 붙이지 않습니다.
export const PAGE_HEADER_SOURCE = "/((?!judge/worker\\.js).*)";

// 웹 전용: 채점 워커와 Storybook을 뺀 모든 경로입니다. Storybook에는 아래 헤더만 붙어야 합니다.
// 두 CSP가 겹치면 Storybook의 미리보기 iframe(같은 출처)이 frame-ancestors 'none'에 막힙니다.
export const WEB_PAGE_HEADER_SOURCE = "/((?!judge/worker\\.js|storybook/).*)";

// 웹에 함께 실린 Storybook(/storybook/)입니다. 사이드바가 같은 출처의 미리보기를 iframe으로 띄우므로 이 경로에서만 같은 출처 프레임을 허용합니다.
export const STORYBOOK_HEADER_SOURCE = "/storybook/:path*";

// Storybook 경로에 붙일 헤더입니다.
export function storybookHeaders() {
  return securityHeaders({ sameOriginFrames: true });
}
