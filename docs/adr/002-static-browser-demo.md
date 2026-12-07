# ADR-002: 공개 데모를 서버 없는 정적 브라우저 데모로

- 상태: 승인됨
- 작성일: 2026-12-08(결정은 2026-12-06, 1.8.0)

## 배경

공개 데모(유저 웹·백오피스)는 Vercel(Hobby) 서버리스에서 메모리 PGlite 시드로 돌았습니다. 2026-12-06 Vercel 팀이 무료 사용량 초과로 2027-01-05까지 일시 중지되어 다른 곳으로 옮겨야 했습니다. 요건은 그대로입니다: 비용 없이, 실제 DB 접속 정보·유료 키 없이, 모든 화면 축을 누구나 볼 수 있어야 하고, 서버 모드(Next.js 서버·NestJS API·PostgreSQL) 코드는 바꾸지 않아야 합니다.

## 검토한 대안

1. Cloudflare Workers(무료)에 Next.js 서버를 그대로 올림(OpenNext)
2. 다른 무료 서버 호스팅으로 옮김
3. 서버 없이 정적 파일로 내보내고, 같은 서비스(`@unravel/core`)를 방문자 브라우저 안의 PGlite로 부름

## 결정

3번입니다. `NEXT_PUBLIC_STATIC_DEMO=1`이면 두 앱을 `output: "export"`로 내보내 Cloudflare Pages에 올립니다. 라우트는 `*.demo.tsx`만 고르고(`pageExtensions`), 서버 쪽 모듈은 같은 이름의 `x.demo.ts`로 바꿔 끼웁니다(`turbopack.resolveExtensions`). 화면 본문(`XxxBody`)은 서버 모드와 같은 함수를 `DemoAsync`가 브라우저에서 부릅니다. 데이터는 IndexedDB에 저장되는 PGlite, 로그인 토큰은 localStorage의 서명 없는 데모 토큰입니다.

## 이유

- Workers 무료 요금제는 요청당 CPU 10ms인데, 서버에서 메모리 PGlite를 만들고 질의 한 번 하는 데만 CPU가 약 2.6초 들어(다른 저장소에서 잰 값) 한도 안에서 돌 수 없습니다.
- 화면이 `api()` 한 창구만 보고 권한·검증이 서비스에만 있어서([ADR-001](001-yarn-turborepo-nextjs-fsd.md)), 창구 뒤의 구현만 바꾸면 같은 화면과 같은 규칙이 브라우저에서 돕니다.
- 채점은 원래 브라우저 워커에서 하므로 서버가 없어도 달라지지 않습니다.
- 서버 모드 파일을 고치지 않고 `.demo` 파일을 더하는 방식이라, 서버 모드로 되돌릴 때 지울 것만 있습니다.

## 결과와 주의

- 데모 데이터는 방문자 브라우저마다 따로이고, 유저 웹과 백오피스도 출처가 달라 따로입니다. 처음 방문 때 PGlite 파일(약 15MB)을 받습니다.
- 서버 액션·서버 본문을 고치면 같은 이름의 `.demo` 모듈과 `*-demo-page.tsx`도 맞춰야 합니다. CI는 서버 빌드를 검사하므로 정적 데모는 배포 뒤 `yarn workspace @unravel/web test:e2e:static`으로 확인합니다(이 명세는 CI에서 돌지 않으니 문제 이름·문구가 바뀌면 함께 고칩니다).
- 응답 헤더는 `out/_headers`, 동적 주소는 `out/_redirects`가 맡습니다(`scripts/pages-files.mjs`). 브라우저 PGlite 때문에 CSP에 `'wasm-unsafe-eval'`이 더해집니다.
- 되돌리는 방법은 [DEPLOYMENT.md](../../DEPLOYMENT.md)의 "되돌리는 방법"에 있습니다.
