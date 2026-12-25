# 개발 가이드

## 폴더

```
apps/
  web/     유저 웹(학습자·기업) Next.js 16, FSD(_app·_pages·widgets·features·entities·shared), e2e/
  admin/   백오피스 Next.js 16, FSD
  api/     NestJS 12 REST API(esbuild 번들), test/
packages/
  core/    Drizzle 스키마·마이그레이션·서비스·인증·시드·게이트웨이
  domain/  zod 스키마·타입(서식 문서, 채점 규칙, 문제, 제출, 코딩 테스트)
  judge/   채점 워커(createJudgeCore·installJudgeWorker)와 실행기(runCases)
  markdown/ 문제·해설 마크다운 파이프라인(서버 전용, sanitize 스키마 src/schema.ts)
  ui/      디자인 토큰·컴포넌트·글꼴·로고(src/brand/logo.svg), Storybook
  app/     두 Next.js 앱이 함께 쓰는 클라이언트 코드(DemoAsync·demo·RegradeButton)
  config/  tsconfig, tsc7, 보안 헤더
```

## 데이터 창구(Gateway)

- 화면은 `api()`(각 앱 `shared/api/server.ts`) 하나로만 데이터를 읽고 씁니다. `gatewayFromEnv()`가 환경 변수로 구현을 고릅니다.
  - `API_URL` 있음 → `createResilientGateway(createHttpGateway(API_URL), 로컬)`: API가 네트워크 오류·시간 초과(3초)·5xx면 로컬(메모리 PGlite)로 같은 요청을 다시 하고 1분 동안 로컬을 씁니다. 업무 오류(AppError)는 그대로 전합니다.
  - `DATABASE_URL` 있음 → 같은 프로세스에서 PostgreSQL. 3초 안에 닿지 않으면 메모리 PGlite로 대신(`connectWithFallback`).
  - 둘 다 없음 → 메모리 PGlite + 시드.
- NestJS 컨트롤러도 같은 서비스(`@unravel/core`의 `auth`·`problems`·`submissions`·`assessments`·`admin`)를 부릅니다. 권한(`requireActor`)·검증(`validate`)은 서비스에만 둡니다.
- HTTP 호출은 openapi-fetch(0.17.0)로 합니다. NestJS 컨트롤러에서 만든 OpenAPI 명세(`apps/api/openapi.json`, `@nestjs/swagger`)를 `openapi-typescript`가 `@unravel/domain`의 `ApiPaths` 타입(`api-paths.generated.ts`)으로 바꾸고, `createHttpGateway`와 웹 `apiClient`(`shared/api/client.ts`)가 `createClient<…>()`로 이 경로만 부릅니다. 응답은 지금처럼 zod 스키마로 검증합니다.
  - 데코레이터 메타데이터를 쓰지 않으므로 경로·쿼리·본문 매개변수는 `@ApiParam`·`@ApiQuery`·`@ApiBody`로 적습니다. 컨트롤러를 고치면 `yarn workspace @unravel/api openapi`로 두 파일을 다시 만들어 함께 커밋합니다(API 테스트가 같은지 확인).
  - 웹 브라우저가 부르는 `/api/submissions`는 Next 라우트 핸들러(`src/app/api/submissions/route.ts`)이며 NestJS `GET /submissions`와 같은 모양에 `/api`만 붙입니다. 그래서 웹 클라이언트는 `baseUrl: "/api"`로 명세 중 이 경로의 `get`만 골라 씁니다(같은 출처, CSP `connect-src 'self'`).
- 오류는 `AppError(code, message, fieldErrors)`. 서버 액션은 `runAction()`으로 `{ ok, message, fieldErrors }`로 바꾸고, NestJS는 필터가 상태 코드로 바꿉니다.

## 인증

- 로그인하면 JWT(HS256, 7일)를 httpOnly 쿠키(`unravel_session`, 백오피스는 `unravel_admin_session`)에 둡니다. 서버 컴포넌트는 `getSession()`(요청마다 한 번)으로 사용자를 읽습니다.
- 비밀번호는 scrypt(N=16384)로 저장합니다. 로그인 실패 문구는 계정 유무를 드러내지 않습니다.
- 백오피스는 운영자만 들어옵니다(`requireAdmin`).

## Next.js 16

- `cacheComponents: true`, `partialPrefetching: true`. 쿠키·검색어·DB를 읽는 부분은 `<Suspense>` 안에 둡니다. 공개 문제 목록·문제 제목은 `'use cache'` + `cacheLife("minutes")` + `cacheTag("problems")`.
- PGlite는 `serverExternalPackages`로 번들하지 않습니다. 워크스페이스 패키지는 `transpilePackages`.
- `agentRules: false`로 `next dev`가 AGENTS.md에 영어 블록을 넣지 않게 했습니다.

## 문제·해설 마크다운

- 문제 설명·단계 본문·접근 방법·핵심 아이디어는 `{ type: "markdown", source }`로 저장합니다. 1.4.0까지의 Tiptap JSON(`{ type: "doc" }`)도 읽을 수 있고(`contentDocSchema`), 그릴 때 `richDocToMarkdown`으로 바꿔 같은 파이프라인을 지납니다. 학습 노트는 그대로 Tiptap JSON입니다.
- 렌더링은 `@unravel/markdown`(`renderProblem`·`renderContent`·`renderMarkdown`)이 서버에서만 합니다(`server-only`). 결과는 React 요소라 서버 컴포넌트에서 클라이언트 컴포넌트(`StepReveal`·`EditorialReveal`)에 props로 넘깁니다. 클라이언트 컴포넌트에서 `@unravel/markdown`을 가져오면 빌드가 실패합니다.
- 순서: remark-parse → remark-gfm → remark-cjk-friendly(한국어 옆 `**강조**`) → remark-math → remark-rehype(원문 HTML 버림) → 제목 내리기 → rehype-katex(HTML+MathML, `trust: false`) → rehype-pretty-code(Shiki, 필요한 문법만·JS 정규식 엔진) → 언어 이름표·코드 영역 → rehype-slug(`md-<문서>-`) + rehype-autolink-headings → rehype-sanitize(`src/schema.ts`) → rehype-react.
- sanitize 허용 목록을 넓힐 때는 `render.test.tsx`의 XSS 테스트를 함께 늘립니다. 이미지는 오프라인에서 깨지고 추적에 쓰일 수 있어 그리지 않습니다.
- 코드 강조 언어: JavaScript·TypeScript·Python·Java·C++·JSON·Bash. 그 밖의 언어는 강조 없이 언어 이름표만 답니다.
- Storybook은 브라우저에서 돌아 파이프라인을 부를 수 없으므로 `packages/ui/src/stories/markdown.generated.json`(파이프라인 결과)을 그립니다. 원문·파이프라인을 바꾸면 `UPDATE_FIXTURES=1 yarn workspace @unravel/markdown test`로 다시 만듭니다(테스트가 최신인지 확인).

## 시드 문제 추가

1. 난이도별 파일 `packages/core/src/seed/problem-sets/level-*.ts`의 배열에 `ProblemDraft`(`shared.ts`) 하나를 더합니다. 문제마다 달라지는 것만 적습니다: 주소 이름·제목·태그·한 줄 소개, 본문(`story`·`inputs`·`output`, 표·수식은 `extra`), 시작 코드의 매개변수와 돌려줄 값(`params`·`fallback`), 예시와 숨은 테스트(`c([인자], 기대값)`), 해설(`reread`·`trace`·`plan`·`edges`), 주석을 단 모범 답안(`answer`)과 다른 방법으로 쓴 기준 풀이(`reference`), 해설 정보(`approach`·`keyIdea`·`time`·`space`·`note`·`pitfalls`). 본문은 처음부터 마크다운으로 씁니다.
2. `buildProblems(level, drafts)`가 본문 제목(입력·출력), 시작 코드, 해설 5단계, 모범 답안 해설, 공개 시각(`publishedAt(level, 순번)`)을 채워 시드 모양으로 펼칩니다. 배열에 적은 순서가 공개 순서이므로 **끝에 더합니다**(가운데에 끼우면 뒤 문제들의 공개 시각이 밀려 피드 날짜가 바뀝니다).
3. `yarn workspace @unravel/core test`: 입력 규칙, 기준 풀이·모범 답안·해설 코드가 모든 테스트를 시간 제한 안에 통과하는지, 시작 코드가 정답이 아닌지 확인합니다(`level-*.test.ts` → `check-problems.ts`). 큰 입력은 파일 맨 위에서 식으로 만들고, 워커 출력이 500자까지라 기대값은 짧게 둡니다.
4. 문제 수가 바뀌면 개수를 적은 테스트(`gateway.test.ts`·`env-gateway.test.ts`·`http-gateway.test.ts`, E2E의 문제 수)와 README·`docs/demo.md`를 함께 고칩니다.
5. 문제는 직접 만든 원본만 씁니다.

## 공용 도우미(같은 코드를 두 번 쓰지 않기)

| 있는 곳                     | 이름                                                                                           | 쓰는 곳                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `@unravel/core`             | `ActionResult`, `runAction()`                                                                  | 두 앱의 서버 액션과 정적 데모의 브라우저 함수(`shared/api/server*.ts`가 다시 내보냄)                    |
| `@unravel/core` 서비스      | `summaryColumns`·`detailColumns`, `findProblemRef()`, `submissionCounts(db, ids?)`, `isUuid()` | 큰 jsonb 열(숨은 테스트·참고 풀이)을 읽지 않고 필요한 열·개수만 읽을 때                                 |
| `@unravel/domain`           | `formatDateTime()`, `percent()`, `pad2()`                                                      | 두 앱과 `@unravel/ui`(각 앱 `shared/lib`가 다시 내보냄)                                                 |
| `@unravel/ui`               | `cx()`, `inlineCode()`                                                                         | 클래스 이름 잇기(조건부 클래스), 평문 속 백틱 구간을 `<code>`로(모범 답안 해설의 흔한 실수·복잡도 설명) |
| 유저 웹 `shared/lib`        | `SearchParams`, `stringParam()`, `useStoredNumber()`, `readDraft()` 등                         | 주소의 `?` 값 읽기, 브라우저에 기억한 숫자(펼친 단계 수 등)                                             |
| 유저 웹 `features/auth/lib` | `homeOf`, `safeNext()`                                                                         | 로그인 뒤 갈 곳(서버 액션과 정적 데모가 같이 씀)                                                        |
| 백오피스                    | `shared/lib`의 `splitWords()`·`splitList()`, `_pages/problem-edit/lib/render-preview.ts`       | 낱말 애니메이션, 쉼표·줄 목록, 미리보기(서버 액션과 정적 데모가 같이 씀)                                |

새 도우미는 쓰는 곳이 둘 이상일 때만 만들고, 가장 가까운 공통 층에 둡니다(한 앱 안이면 `shared/lib`, 두 앱이면 패키지).

번들 크기를 지키는 두 가지(1.9.1에서 유저 웹 JS가 기준을 3.27 kB 넘었다가 찾은 것):

- `"use client"` 모듈(훅 등)은 `shared/lib/index.ts` 목록에 넣지 않습니다. 목록을 가져오는 서버 컴포넌트마다 그 모듈과 의존 모듈이 라우트 청크에 실립니다. 쓰는 쪽이 `@/shared/lib/use-stored-number`처럼 직접 가져옵니다.
- 앱 코드의 목록(`@/shared/lib`)은 안 쓰는 모듈이 빠지지 않습니다(패키지는 `sideEffects: false`라 빠짐). 브라우저에서 도는 컴포넌트가 `pad2` 하나만 필요하면 `@unravel/domain`에서 바로 가져옵니다. 번들이 늘면 `yarn size`와 `yarn analyze:web`으로 어느 모듈이 여러 청크에 들어갔는지 봅니다.

## React 19.3 문법을 쓰는 곳

- `<ViewTransition name="problem-title-<slug>">`: 문제 목록의 제목(`entities/problem/ui/problem-table.tsx`)과 문제 화면의 h1(`_pages/problem/ui/problem-page.tsx`)을 같은 이름으로 이어 줍니다. 움직임 줄이기는 `packages/ui/src/styles/global.scss`의 `::view-transition-*`가 끕니다.
- `useEffectEvent`: 응시 타이머(`features/attempt/ui/countdown.tsx`)와 풀이 화면(`features/solve/ui/solve-workspace.tsx`). Effect 안에서 최신 props를 읽되 그 값 때문에 Effect가 다시 돌지 않게 합니다. 의존성 배열을 `biome-ignore`로 피하지 않습니다.
- `ref`는 prop으로 넘깁니다(`forwardRef` 없음). `useActionState`·`useTransition`으로 폼 상태를 다룹니다.
- 리스너를 여러 개 붙이는 Effect는 `AbortController`의 `signal` 하나로 정리합니다(`intro-scene.tsx`·`horizon-journey.tsx`·`horizon-scene.tsx`).

## 주석

- 소스 주석은 처음 읽는 사람에게 설명하듯 존댓말로 씁니다: 파일 맨 위에 그 파일의 역할, 의미 있는 줄마다 그 위에 "무엇을, 왜". 단순 대입·단순 import·이름만 봐도 아는 줄에는 달지 않습니다.
- SCSS도 같습니다: 블록마다 역할, 이유가 드러나지 않는 속성(z-index·쌓임 맥락·움직임 줄이기 등)에 설명을 답니다. 속성 사이의 `//` 주석 앞에는 빈 줄을 둡니다(Stylelint `scss/double-slash-comment-empty-line-before`). 선택자 목록(`.a,` 다음 줄 `.b {`) 사이에는 주석을 넣지 않습니다.
- 데이터·생성 파일(시드 문제, JSON, `*.generated.ts`)은 파일 맨 위 설명만 두고 줄별 주석은 달지 않습니다. JSX 자식 자리에서는 `{/* … */}`로 씁니다(`//`로 쓰면 글자로 그려지고 Biome `noCommentText`가 잡습니다).
- 지시 주석(`biome-ignore`, `/* v8 ignore */`, `@param`·`@returns`)과 `"use client"`·`"use server"`·`"use no memo"`·`"use cache"` 지시문은 뜻이 있는 코드입니다. 주석을 정리할 때 지우지 않습니다.
- 채점 워커(`packages/judge/src/core.ts`)의 두 함수는 `.toString()`으로 워커 파일이 됩니다. 주석은 달아도 되지만 함수 밖의 것을 참조하면 안 됩니다.

## 검색·피드·구조화 데이터

- 코드는 유저 웹 `apps/web/src/_app/seo/`(사이트맵·robots·피드)와 `shared/lib`(`feed.ts` RSS 빌더, `structured-data.ts` JSON-LD·정식 주소)에 있고, `src/app/{sitemap.ts,robots.ts,feed.xml/route.ts}`는 다시 내보내기만 합니다. 문제 데이터는 `getCatalog()`(`use cache`)를 그대로 써서 피드·사이트맵도 같은 캐시를 탑니다(Cache Components에서 GET 핸들러는 캐시된 값만 쓰면 빌드 때 만들어집니다).
- 피드 항목: 공개된 문제(제목·한 줄 소개·난이도·태그, 날짜는 `updatedAt`)와 CHANGELOG의 릴리스. 해설·풀이·숨은 테스트는 담지 않습니다(`seo.spec.ts`가 확인).
- CHANGELOG는 서버리스 번들에 없으므로 `yarn workspace @unravel/web releases`가 `apps/web/src/entities/release/model/releases.generated.ts`를 만듭니다. CHANGELOG를 고쳤다면 다시 만들어 함께 커밋하세요(`parse-changelog.test.ts`가 둘이 같은지 확인합니다).
- 새 공개 화면을 더하면 `buildSitemap`에 넣을지, 로그인이 필요하면 `robots.ts`의 `DISALLOWED_PATHS`에 넣을지 정합니다. 페이지가 `alternates`를 정하면 부모의 피드 링크를 덮으므로 `pageAlternates(경로)`를 씁니다.
- 해설 단계의 흐름은 `@unravel/domain`의 제너레이터(`stepReveal`, 감싼 `createStepRevealer`)가 정하고 `StepReveal`이 그립니다.

## 품질 검사(`yarn check`)

- `yarn check` = `yarn check:static`(린트·타입·단위 테스트와 커버리지 기준·커버리지 표) + `yarn check:e2e`(빌드 → `yarn size` → `yarn test:e2e` → `yarn perf:lighthouse`). CI의 두 작업이 같은 스크립트를 부르고, 세 번째 작업 `gate`(main 보호의 필수 검사)가 두 결과를 모아 판정합니다.
- 커버리지: Jest 내장(V8). 공통 설정은 `@unravel/config/jest-coverage`. judge·markdown·domain과 core 게이트웨이 네 파일은 80% 미만이면 실패하고, 나머지 패키지는 1.6.2 측정값이 기준선입니다(값은 각 `jest.config.mjs` 주석). 기준선은 올리기만 하고 내리지 않습니다. `yarn coverage:summary`가 표를 만들고 CI는 `$GITHUB_STEP_SUMMARY`에 붙입니다.
- 번들 크기: `.size-limit.json`(brotli, 1.6.2 측정값). 예외로 2026-12-08 Next.js 16.5.0으로 올릴 때 런타임이 커져 유저 웹 JS를 344→346kB, 백오피스 JS를 199→200kB로 올렸습니다(사용자 결정). Lighthouse CI: `lighthouse/`(데스크톱 설정, 카테고리 점수 최솟값은 1.6.2 CI 측정값), 결과는 `.lighthouseci/`에 파일로만 남습니다.
- API 부하: `yarn build` 뒤 `yarn perf:api`가 메모리 PGlite API를 3430 포트에 띄워 autocannon으로 잽니다(로컬 전용, 운영 DB·주소에 쓰지 않음).
- 시각 회귀: `e2e/visual.spec.ts`(유저 웹·백오피스 주요 화면 데스크톱·모바일, Storybook 모든 스토리). 글꼴 렌더링이 운영체제마다 달라 Linux(CI)에서만 돌고 macOS에서는 건너뜁니다. CI는 `VISUAL_UPDATE=missing`으로 돌아 기준 이미지(`e2e/__screenshots__/`)가 있는 화면은 비교하고 없는 화면만 새로 만들어 `visual-baseline` 아티팩트로 올립니다. 화면을 일부러 바꿨다면 그 화면의 기준 이미지만 지운 채 푸시해, 아티팩트의 새 이미지를 받아 커밋합니다.
- 접근성: 모든 화면·상태를 axe로 봅니다(`web`·`admin`·`offline`·`a11y`(공개 문제 100개 × 설명·모든 단계·모범 답안 해설)·`storybook`). Storybook a11y 애드온은 `a11y.test: "error"`라 위반이 있으면 실패합니다.

## 개발 도구

- 커밋 전 검사: Husky(`.husky/pre-commit`) → lint-staged가 바뀐 파일에만 `biome check --write`를, SCSS에는 `stylelint --fix`를 돌립니다. `yarn install`의 `prepare` 스크립트가 설치하며(`husky || true`) CI 등 `.git`이 없는 환경에서도 실패하지 않습니다. `--no-verify`로 우회하지 않습니다.
- 번들 분석: `yarn analyze:web`·`yarn analyze:admin`이 webpack 빌드로 `@next/bundle-analyzer`를 켜(`ANALYZE=true`일 때만) `apps/<앱>/.next/analyze/{client,nodejs,edge}.html`을 만듭니다. 기본 빌드(Turbopack)에는 영향이 없습니다. Turbopack 번들은 앱 폴더에서 `yarn next analyze`로도 볼 수 있습니다.
- README 스크린샷: `yarn screenshots`(`scripts/screenshots.mjs`)가 공개 데모에서 "핵심 화면" 15장을 `docs/screenshots/`에 다시 찍습니다(1440×900 배율 1, `admin-mobile`만 390×844). `yarn screenshots problems me`처럼 이름을 주면 그 장만 찍으므로, 화면이 바뀐 장만 교체합니다. 배포 전 화면은 `yarn build:static` 뒤 두 `out/`을 띄우고 `STATIC_WEB_URL`·`STATIC_ADMIN_URL`로 주소를 바꿔 찍고, `SCREENSHOTS_DIR`로 저장 폴더를 바꿀 수 있습니다. 글꼴·등장 애니메이션이 끝난 뒤 찍는 조건 대기라 기기가 느려도 같은 화면이 나옵니다(스크롤 구동 애니메이션은 기다리지 않음).

## E2E

- `yarn test:e2e`는 웹·백오피스를 빌드한 뒤 Playwright 프로젝트 `e2e`(흐름·axe), `mobile`(가로 넘침), `offline`(외부 요청 차단·대체 데이터), `storybook`(모든 스토리 axe, 움직임 줄이기), `a11y`(e2e 프로젝트 안, 문제 100개 axe), Linux에서는 `visual-desktop`·`visual-mobile`(시각 회귀)을 돌립니다.
- 포트 3410~3413을 씁니다. 다른 세션·프로젝트와 겹치면 `E2E_PORT=<첫 포트> yarn workspace @unravel/web test:e2e`로 바꿉니다(`apps/web/e2e/ports.ts`가 이어지는 네 번호를 씀). 다른 프로젝트 서버를 끄지 않습니다.
