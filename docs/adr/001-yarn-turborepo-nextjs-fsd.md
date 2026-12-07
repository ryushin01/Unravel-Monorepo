# ADR-001: Yarn 4 + Turborepo 모노레포에 Next.js 앱 둘, 데이터 창구(Gateway) 하나

- 상태: 승인됨
- 작성일: 2026-12-05

## 배경

Unravel은 학습자·기업이 쓰는 유저 웹, 운영사 백오피스, NestJS REST API를 한 저장소에서 만듭니다. 요건은 세 가지입니다. `.env` 없이 받아서 실행해도 모든 화면이 시드로 떠야 하고, 공개 데모는 Vercel 서버리스에 올라가 API 서버를 둘 수 없으며, 사용자 코드를 서버에서 실행하면 안 됩니다.

## 검토한 대안

1. 앱마다 저장소를 나누고 API 클라이언트를 복사
2. 화면이 항상 NestJS API를 부르게 하고 데모에도 API를 띄움
3. 모노레포 + 화면은 `Gateway` 한 창구만 보고, 환경 변수로 구현(HTTP · PostgreSQL · 메모리 PGlite)을 고름

## 결정

Yarn 4(`node-modules` 링커) workspaces + Turborepo로 `apps/web`·`apps/admin`·`apps/api`와 `packages/core`·`domain`·`judge`·`markdown`·`ui`·`config`를 둡니다. 두 앱은 Next.js 16(App Router, Cache Components)에 Feature-Sliced Design을 쓰고 Steiger가 검사합니다. 화면은 `api()` 한 창구로만 데이터를 읽고 쓰며, `API_URL`이 있으면 NestJS API, 없으면 같은 프로세스에서 서비스를 바로 부릅니다. 린트·서식은 Biome, SCSS는 Stylelint로 나눕니다.

## 이유

- 권한·검증 규칙이 `@unravel/core` 서비스에만 있어 Next.js 직접 호출과 NestJS 경로의 동작이 같습니다.
- 메모리 PGlite 시드로 데모와 오프라인 실행이 외부 DB 없이 됩니다. API가 3초 안에 답하지 않으면 로컬 서비스로 대신합니다.
- 채점은 브라우저 워커에서만 해 서버가 사용자 코드를 실행하지 않습니다.
- Turborepo가 바뀐 앱만 빌드·검사하고 Vercel의 영향받은 프로젝트만 배포(`enableAffectedProjectsDeployments`)하게 합니다.

## 결과와 주의

- 데모의 서버리스 인스턴스마다 DB가 따로이므로 데모 데이터는 다시 시작하면 초기화되고, 시드 행의 id는 이름에서 만든 고정 값입니다(`docs/demo.md`).
- 타입 검사는 TypeScript 7(`tsc7`), 도구는 TypeScript 6이라 루트 `typescript`를 7로 올리지 않습니다.
- NestJS 컨트롤러를 바꾸면 `apps/api/openapi.json`과 `ApiPaths` 타입을 다시 만들어 함께 커밋합니다.

## 이후 변경

- 2026-12-06(1.8.0): 공개 데모를 Vercel 서버리스에서 Cloudflare Pages의 정적 브라우저 데모로 옮겼습니다. 배경의 "공개 데모는 Vercel 서버리스에 올라가"와 이유의 Vercel 배포 항목, 결과의 "서버리스 인스턴스마다 DB가 따로"는 그때까지의 사실입니다. 지금은 방문자 브라우저마다 데이터가 따로입니다([ADR-002](002-static-browser-demo.md)). 모노레포·FSD·데이터 창구 하나라는 결정은 그대로이고, 창구 덕분에 화면 코드를 바꾸지 않고 옮길 수 있었습니다.
