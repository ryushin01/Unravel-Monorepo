# Unravel-Monorepo — 에이전트 작업 안내

이 저장소의 규칙입니다. 자세한 내용은 `README.md`, `docs/DEVELOPMENT.md`, `docs/judge.md`, `docs/demo.md`, `docs/ARCHITECTURE.md`·`sequence-diagrams.md`·`API.md`·`INTEGRATION.md`·`DESIGN_SYSTEM.md`, `DEPLOYMENT.md`·`docs/RUNBOOK.md`, `CHANGELOG.md`에 있습니다. `next dev`가 넣던 영어 안내 블록은 두 Next.js 앱의 `next.config.ts`에서 `agentRules: false`로 꺼 두었고, 이 파일은 손으로 관리합니다. Next.js 16은 학습 데이터와 API가 다를 수 있으니 코드를 쓰기 전에 앱 폴더의 `node_modules/next/dist/docs/` 안내를 읽고 지원 중단 안내를 따릅니다(이 저장소는 루트 `node_modules/next/dist/docs/`).

## 1. 프로젝트 개요

- Unravel(언래블): 알고리즘 문제를 브라우저에서 풀고 단계별 텍스트 해설로 한 단계씩 풀어내는 학습·코딩 테스트 서비스. 문제·해설은 모두 직접 만든 원본입니다.
- 화면 축: 유저 웹(학습자 · 코딩 테스트를 여는 기업 담당자) `apps/web` · 운영사 백오피스 `apps/admin`
- 공개 데모(Cloudflare Pages, 브라우저 데모): 유저 웹 https://unravel-web-ryushin01.pages.dev/ · 백오피스 https://unravel-admin-ryushin01.pages.dev/ · Storybook `/storybook/`(유저 웹)
- 디자인: 유저 웹은 CSS Design Awards 'Event Horizon'(2026-05-02 Website of the Day), 백오피스는 'Flyshare'(2026-11-13 Special Kudos)를 사용 허락을 받아 따라 만들었습니다. 코드·이미지·유료 글꼴은 가져오지 않았습니다(`docs/design.md`). 공용 컴포넌트 색·모양은 CSS 사용자 속성(`--u-*`, 기본값 `packages/ui/src/styles/_theme-defaults.scss`)이고, 백오피스는 `apps/admin/src/_app/styles/flyshare-theme.scss`가 덮어씁니다.

## 2. 기술 스택과 구조

- Yarn 4.19 workspaces(`nodeLinker: node-modules`) + Turborepo 2. Node.js 24 이상(`.node-version`).
- `apps/web`(포트 3000)·`apps/admin`(3001): Next.js 16.5(App Router, Turbopack, Cache Components `use cache`, Server Actions), React 19.3 + React Compiler, Sass 모듈, TanStack Query(제출 기록), js-cookie(편집기 설정), Tiptap 3(학습 노트).
- `apps/api`(4000): NestJS 12 REST API. esbuild로 한 파일로 묶고, 주입은 `@Inject(토큰)`으로 적어 데코레이터 메타데이터 없이 동작합니다.
- `packages/core`: Drizzle ORM 스키마·마이그레이션(`drizzle/`, `src/db/migrations.generated.ts`), 서비스(권한·검증은 여기서만), JWT(jsonwebtoken)·scrypt, 시드, 게이트웨이(로컬·HTTP·대체). `packages/domain`: zod 스키마·타입. 판별 유니온 분기는 ts-pattern `match(...).exhaustive()`로 씁니다(단순 `if` 하나는 그대로). `packages/markdown`: 문제·해설 마크다운 파이프라인(unified·remark·rehype·KaTeX·Shiki, 서버 전용 `server-only`, sanitize 스키마 `src/schema.ts`). `packages/judge`: 채점 워커와 실행기. `packages/ui`: 디자인 토큰·컴포넌트·Storybook 10·저장소 안 글꼴. `packages/app`: 두 Next.js 앱이 함께 쓰는 클라이언트 코드(`DemoAsync`·정적 데모 판 번호 `demo`·`RegradeButton`, 모듈마다 따로 내보냄). `packages/config`: tsconfig·`tsc7`·보안 헤더.
- 데이터 흐름: 화면 → `Gateway` 한 창구. `API_URL`이 있으면 NestJS API, 없으면 같은 프로세스에서 서비스(PostgreSQL 또는 메모리 PGlite)를 바로 부릅니다(`packages/core/src/env-gateway.ts`).
- Feature-Sliced Design v2.1. 층은 `_app → _pages → widgets → features → entities → shared`이고 슬라이스 밖에서는 `index.ts`(서버 전용은 `index.server.ts`)로만 가져옵니다. 한 페이지에서만 쓰는 UI·Server Action은 그 페이지 슬라이스(`ui`·`api`)에 둡니다. `src/app`의 라우트 파일은 다시 내보내기만 합니다. Steiger(`yarn lint`)가 검사합니다.
- 정적 데모(브라우저 데모): `NEXT_PUBLIC_STATIC_DEMO=1` 빌드는 `output: "export"`로 `out/`을 만들고, 라우트는 `src/app/**/*.demo.tsx`만(pageExtensions), 가져오기는 `x.demo.ts`가 있으면 `x.ts` 대신(turbopack.resolveExtensions) 씁니다. 서버 액션·쿠키·DB 대신 브라우저 PGlite(IndexedDB)·localStorage를 부르는 모듈(`shared/api/server.demo.ts`, `**/api/*actions.demo.ts`, `packages/core/src/**/*.demo.ts`)과, 서버 본문(`export async function XxxBody`, `"use no memo"`)을 브라우저에서 부르는 `*-demo-page.tsx`(`DemoAsync`)가 있습니다. 서버 코드를 고치면 같은 이름의 `.demo` 쪽도 맞춥니다(`docs/demo.md`).
- 채점은 서버에서 하지 않습니다. 사용자 코드는 브라우저의 Web Worker(`/judge/worker.js`, 네트워크를 막는 따로 된 CSP)에서만 실행합니다. 규칙은 `docs/judge.md`.

## 3. 설치·개발 명령

- `yarn install` → `yarn dev`(웹 3000 + 백오피스 3001, `.env` 없이 메모리 PGlite 시드) / `yarn dev:web` / `yarn dev:admin` / `yarn dev:api`
- 시드 계정(개발용, 비밀번호 `unravel1234`): 학습자 `learner@unravel.dev`, 기업 `hiring@byeolbit.example`, 운영자 `ops@unravel.dev`. 데모 초대 코드 `BYEOL1`.
- 환경 변수(이름만, `.env.example`): `DATABASE_URL`, `JWT_SECRET`, `API_URL`, `NEXT_PUBLIC_DEMO`, `NEXT_PUBLIC_WEB_URL`, `NEXT_PUBLIC_ADMIN_URL`, `PORT`, `CORS_ORIGINS`
- DB: `packages/core/src/db/schema.ts`를 고치면 `yarn db:generate`(SQL과 `migrations.generated.ts`를 함께 만듦)로 만들고 함께 커밋합니다. 운영 DB 반영은 `yarn db:migrate`.
- 정적 데모: `yarn build:static`(Storybook → 두 앱 `out/`, `_headers`·`_redirects` 생성) / `yarn deploy:pages`(빌드 후 wrangler로 두 Pages 프로젝트에 배포) / `yarn workspace @unravel/web test:e2e:static`(배포본 E2E, `STATIC_WEB_URL`·`STATIC_ADMIN_URL`로 주소 바꿈)
- 번들 분석: `yarn analyze:web`·`yarn analyze:admin`(`ANALYZE=true` webpack 빌드, 결과 `apps/<앱>/.next/analyze/`)
- 그 밖: `yarn storybook`(6006), `yarn build-storybook`, `yarn screenshots [이름 …]`(README 스크린샷 15장을 공개 데모에서 다시 찍음, `docs/DEVELOPMENT.md` 개발 도구), `yarn workspace @unravel/api openapi`(NestJS 컨트롤러를 고치면 `apps/api/openapi.json`과 `ApiPaths` 타입을 다시 만들어 함께 커밋, HTTP 호출은 openapi-fetch 0.17.0)
- `CHANGELOG.md`를 고치면 `yarn workspace @unravel/web releases`로 피드용 `releases.generated.ts`를 다시 만들어 함께 커밋합니다(테스트가 확인). 피드·사이트맵·robots는 `apps/web/src/_app/seo/`, 구조화 데이터·정식 주소는 `shared/lib/structured-data.ts`(`docs/DEVELOPMENT.md`)

## 4. 검사·테스트 명령

| 명령             | 내용                                                                    |
| ---------------- | ----------------------------------------------------------------------- |
| `yarn lint`      | Biome(린트·형식·a11y) → Stylelint(SCSS) → Steiger(FSD)                  |
| `yarn typecheck` | 패키지마다 TypeScript 7(`tsc7 --noEmit`), Next 앱은 `next typegen` 먼저 |
| `yarn test`      | Jest 30(도메인·채점·서비스·NestJS supertest·컴포넌트 Testing Library)   |
| `yarn build`     | Storybook → 웹(`public/storybook`으로 복사)·백오피스·API                |
| `yarn test:e2e`  | Playwright: 흐름·axe(WCAG 2.2 AA)·좁은 화면·오프라인·모든 스토리 axe    |

- 완료 기준: `yarn check`(= `check:static` 린트·타입·단위·커버리지 기준 + `check:e2e` 빌드·`size`·E2E·Lighthouse). CI가 같은 두 스크립트를 부릅니다. 커버리지·번들·Lighthouse 기준은 올리기만 하고 내리지 않습니다(`docs/DEVELOPMENT.md` 품질 검사).
- E2E는 프로덕션 빌드를 포트 3410(웹)·3411(백오피스)·3412(API에 닿지 않는 웹)·3413(DB에 닿지 않는 백오피스)으로 띄웁니다. 겹치면 `E2E_PORT`로 첫 포트를 바꿉니다(`apps/web/e2e/ports.ts`, 이어지는 네 번호).
- CI(`.github/workflows/ci.yml`, push main·pull_request): `check`(`yarn check:static`)와 `e2e`(`yarn check:e2e`)를 동시에 돌리고, 둘의 결과를 모으는 `gate`(이름이 main 보호의 필수 검사)가 판정하므로 E2E가 실패해도 병합이 막힙니다. 문서만 바뀐 PR은 무거운 단계를 건너뛰고 서식 검사(`biome check .`)만 돕니다. 시각 회귀는 Linux(CI)에서만 돌고 기준 이미지는 CI 아티팩트로 만듭니다.
- 타입 검사는 TypeScript 7(별칭 `typescript-7`), 도구는 TypeScript 6(`typescript ~6.0.3`)입니다. 루트 `typescript`를 7로 올리지 않습니다.
- 테스트 원칙(Testing Library): 사용자가 보는 동작을 검사하고 요소는 역할·이름으로 찾습니다. 버그를 고치면 고치기 전에 실패하는 테스트를 함께 넣습니다. 시드 문제 100개는 난이도별 파일(`packages/core/src/seed/problem-sets/level-*.ts`, 20개씩)에 `ProblemDraft`로 적고 `buildProblems()`(`shared.ts`)가 펼칩니다. 새 문제는 배열 끝에 더하고(공개 시각이 순번으로 정해짐), `level-*.test.ts`가 참고 풀이·모범 답안·해설 코드로 기대값과 시간 제한을 다시 확인합니다. 워커 출력은 500자까지라 기대값은 짧게 둡니다.

## 5. 코드 스타일

- 커밋 전에 Husky + lint-staged가 바뀐 파일에 Biome(`biome check --write`)와 Stylelint(SCSS)를 돌립니다(`yarn install`의 `prepare`가 설치, `--no-verify` 금지). 훅은 그 전에 gitleaks로 커밋할 변경에 비밀값이 있는지 보고(설치돼 있을 때만, `brew install gitleaks`), CI는 커밋 기록 전체를 봅니다.
- Biome(`biome.json`): 너비 100, 큰따옴표, 세미콜론, trailing comma all, 가져오기 정렬. Stylelint는 `stylelint-config-standard-scss`, CSS 모듈 클래스는 camelCase.
- React Compiler를 켜 두었으므로 성능만을 위한 `useMemo`·`useCallback`·`memo`를 넣지 않습니다. React 19.3 문법을 씁니다: `ref`는 prop으로, Effect 안의 최신 값은 `useEffectEvent`, 문제 제목의 화면 전환은 `<ViewTransition>`, 리스너 정리는 `AbortController` signal.
- 같은 코드를 두 번 쓰지 않습니다. 공용 도우미(`runAction`·`formatDateTime`·`percent`·`pad2`·`cx`·`inlineCode`·`stringParam`·`useStoredNumber` 등, `docs/DEVELOPMENT.md` "공용 도우미")를 먼저 찾습니다. `"use client"` 모듈은 `shared/lib` 목록(`index.ts`)에 넣지 않고 직접 경로로 가져옵니다(번들 중복).
- 주석은 처음 읽는 사람에게 설명하듯 존댓말로 씁니다. 로직·화면 코드(함수·컴포넌트·스타일)는 파일 맨 위에 역할을 적고, 의미 있는 줄마다 위에 무엇을·왜를 답니다(단순 대입·단순 import처럼 뻔한 줄은 뺌). 데이터·생성 파일(시드·JSON·`*.generated.ts`)은 맨 위 설명만 둡니다. JSX 자식 자리는 `{/* … */}`. 지시 주석(`biome-ignore`·`v8 ignore`·`@param`)과 `"use …"` 지시문은 지우지 않습니다.
- TypeScript strict(+`noUncheckedIndexedAccess`). `any`·`as` 단언·`@ts-ignore`를 쓰지 않고, 외부 입력(폼·URL·API 응답·Tiptap JSON)은 `@unravel/domain`의 zod 스키마로 검증합니다. 서비스는 `validate()`와 `requireActor()`로 시작합니다.
- 접근성(WCAG 2.2·KWCAG 2.2): 네이티브 요소 먼저, 대비 4.5:1(토큰 주석에 대비값), `:focus-visible` 외곽선, 조작 크기 44px, 레이블·오류 연결과 오류 요약으로 초점 이동, 바뀌는 안내는 `StatusMessage`(`role="status"`, 처음부터 둠), 스크롤 영역은 `ScrollRegion`, 움직임 줄이기 존중, 본문 바로가기·페이지별 제목.
- 문구는 한국어 존댓말. 디자인 토큰은 `packages/ui/src/styles/_tokens.scss`만 씁니다.

## 6. Git·PR

- GitHub Flow. `main`에 직접 커밋·푸시하지 않고 최신 `main`에서 `feat/…`, `fix/…`, `docs/…`, `chore/…`, `ci/…`, `release/…` 브랜치를 만들어 PR로 병합합니다. PR은 목적 하나로 작게, 본문에 무엇·왜·검사 결과.
- 커밋: Conventional Commits `<타입>: <한국어 요약> x.y.z`(버전을 올린 PR만 끝에 버전). 본문은 `-` 목록. squash 병합이 `(#PR)`을 붙입니다.
- 기여자는 ryushin01만 남깁니다. 작성자 `ryushin0 <141554987+ryushin01@users.noreply.github.com>`, 백엔드(NestJS·DB)가 있어 본문 끝에 `Co-Authored-By: <실제로 작업한 모델> <noreply@anthropic.com>`(모델 이름은 고정하지 않고 그 커밋을 만든 모델로 적음, 예: `Claude Fable 5.2`) 한 줄만 넣습니다. Actions가 커밋하면 작성자를 ryushin01로, Dependabot PR은 같은 변경을 ryushin01 커밋으로 다시 만듭니다.
- 버전: SemVer. 루트와 모든 앱·패키지 `package.json`의 `version`과 README 배지를 함께 맞춥니다. 문서만 바뀐 PR은 올리지 않습니다.
- 변경 기록: Keep a Changelog(`CHANGELOG.md`), `## [x.y.z] - YYYY-MM-DD` 아래 `### 추가`·`### 변경`·`### 수정`·`### 제거`(1.7.x까지의 절은 `### 바뀜`).
- CI가 통과하면 바로 병합합니다. CodeRabbit(`.coderabbit.yaml`, 한국어) 리뷰는 기다리지 않고 이미 달린 맞는 지적만 반영합니다.

## 7. 배포·릴리스

- Cloudflare Pages 프로젝트 `unravel-web-ryushin01`(`apps/web/out`)·`unravel-admin-ryushin01`(`apps/admin/out`), 운영 브랜치 `main`. `main`에 병합되면 `.github/workflows/deploy.yml`이 `yarn deploy:pages`로 올립니다(1.8.2부터, 저장소 시크릿 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`, 없으면 실패, 수동 실행과 `production` 환경은 `main`에서만). 이 Mac에서도 같은 명령으로 올릴 수 있습니다(wrangler OAuth). 1.8.0에 Vercel 팀 일시 중지로 옮겼습니다.
- 두 앱 모두 정적 브라우저 데모입니다(`NEXT_PUBLIC_DEMO=1`·`NEXT_PUBLIC_STATIC_DEMO=1`, 데이터는 방문자 브라우저의 PGlite). 보안 헤더는 `out/_headers`, 동적 주소(id·slug)는 `out/_redirects`가 자리표시 쪽(`_`)으로 보냅니다(`scripts/pages-files.mjs`). 서버 모드로 되돌리는 법은 `DEPLOYMENT.md`.
- 배포 뒤 운영·백오피스·Storybook 주소가 200인지, `yarn workspace @unravel/web test:e2e:static`이 통과하는지 확인합니다. 이 명세(`apps/web/e2e-static/`)는 PR CI가 아니라 배포 워크플로가 배포 직후 돌리므로(1.9.2부터), 문제 이름·화면 문구를 바꾸면 PR에서 함께 고칩니다.
- **서버·DB(서버 폴더 `apps/api/`, `app/api` 서버 라우트, `packages/core/drizzle/`)를 바꾸는 PR은 배포 전 대표 승인 대상입니다.** 절차와 되돌리는 방법은 [`DEPLOYMENT.md`](DEPLOYMENT.md#서버db-변경).
- 릴리스: 병합 뒤 태그·GitHub 릴리스 `vX.Y.Z`(제목도 같음), 대상은 병합 커밋 전체 SHA, 본문은 CHANGELOG 해당 절. 이어서 `bash ~/Documents/Archive/Backup/backup.sh`, 보관함 `01_Projects/Unravel-Monorepo/Unravel-Monorepo v1.0.0 고도화 계획.md`에 기록.

## 8. 오프라인·보안·주의사항

- 오프라인 동작: `.env` 없이 clone → install → dev/build만으로 모든 화면이 시드로 뜹니다. `API_URL`이 3초 안에 답하지 않거나 `DATABASE_URL`에 닿지 않으면 메모리 PGlite로 대신하고 "오프라인 데이터로 표시 중" 안내(`role="status"`)를 띄웁니다. 글꼴·아이콘·채점 워커는 저장소 안에 있습니다. 외부 의존을 늘리면 대체 방식과 `offline.spec.ts` 검사를 함께 둡니다. `offline.spec.ts`는 로컬 실행(3410·3411)과 API·DB 끊김(3412·3413) 두 환경에서 모든 라우트·주요 상태를 외부 요청 없이 돌며 axe까지 확인하므로, 화면을 더하면 이 목록에도 더하고 데이터를 읽는 화면에는 `DataNotice`를 둡니다.
- 비밀값·`.env*`를 커밋하지 않습니다(`.env.example`만). 운영(데모 아님)에서 `JWT_SECRET`(32자 이상)이 없으면 서버가 오류로 멈춥니다. 공개 데모 서명 키는 데모 시드에만 쓰는 공개 값입니다.
- 사용자 코드를 서버에서 실행하는 경로(eval, vm, child_process)를 만들지 않습니다. 워커 CSP(`connect-src 'none'`)와 `PAGE_HEADER_SOURCE` 예외를 함께 유지합니다.
- 문제·해설은 직접 만든 원본만 씁니다. 다른 사이트 문제의 문구·예시를 옮기지 않습니다.
- 절대 금지: `--no-verify`·`biome-ignore`로 검사를 이유 없이 피하기, `main`에 직접 푸시, 다른 프로젝트가 쓰는 포트·프로세스를 끄기.

## 9. 공통 규칙

규칙은 3계층입니다. 1층 전역(`~/.claude/CLAUDE.md`, OpenCode는 `~/.config/opencode/AGENTS.md`로 같은 파일) → 2층 ryushin01 공통(`~/Documents/GitHub/CLAUDE.md`, Claude Code만 읽음) → 3층 이 파일. 충돌하면 이 파일이 우선합니다. 2층을 읽지 못하는 도구를 위해 핵심을 요약합니다.

- 답변·커밋·PR·문서·주석은 한국어로 씁니다.
- 허락을 묻지 않고 끝까지 진행한 뒤 결과를 한 번에 보고합니다. 비용·비밀값 생성·디자인 결정·되돌리기 어려운 일·다른 조직 저장소에 공개로 글 올리기는 먼저 보고하고 결정을 받습니다.
- 사용자의 진행 중인 작업을 보호합니다. 커밋하지 않은 변경이나 원격에 없는 브랜치가 있으면 `git worktree add`로 따로 작업하고 끝나면 지웁니다.
- 기여자는 ryushin01만 남깁니다(6절). 비공개 저장소는 Actions가 돌지 않으므로 같은 검사를 로컬에서 돌려 통과하면 병합합니다(이 저장소는 공개).
- 배포일이 정해지면 그 전에는 PR만 올려 둡니다(이 저장소는 Cloudflare Pages, Vercel 한도와 무관).
- 공개 데모에 실제 DB 접속 정보·유료 키·로컬 `.env` 값을 넣지 않고, 데모 모드가 꺼지면 원래 동작이 그대로여야 합니다.
- 병합 뒤 릴리스·백업·보관함 기록·프로필 README 갱신은 7절을 따릅니다. 다른 세션 공지는 ryushin01 그룹 세션에만 보냅니다.

## 10. 결정·WBS

- 질문·답·결정 전문은 [`docs/DECISIONS.md`](docs/DECISIONS.md)에 남기고, 핵심 결정만 아래에 한 줄로 더합니다.
- 작업 분해는 파트별 [`docs/wbs/`](docs/wbs/README.md)에 씁니다.

### 결정

- 아직 없음
