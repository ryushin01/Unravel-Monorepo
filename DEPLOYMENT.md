# 배포

## 환경

| 환경                | 주소                                               | 내용                                                                                 |
| ------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 유저 웹(공개 데모)  | https://unravel-web-ryushin01.pages.dev/           | Cloudflare Pages 프로젝트 `unravel-web-ryushin01`(`apps/web/out`)                    |
| 백오피스(공개 데모) | https://unravel-admin-ryushin01.pages.dev/         | Cloudflare Pages 프로젝트 `unravel-admin-ryushin01`(`apps/admin/out`)                |
| Storybook           | https://unravel-web-ryushin01.pages.dev/storybook/ | 유저 웹 빌드에 함께 실림(`apps/web/scripts/copy-storybook.mjs`)                      |
| 미리보기            | 필요할 때만                                        | `wrangler pages deploy … --branch <브랜치>`로 올리면 `<브랜치>.<프로젝트>.pages.dev` |
| NestJS API          | 올리지 않음                                        | 브라우저 데모는 같은 서비스(`@unravel/core`)를 브라우저 안에서 부릅니다              |

1.8.0부터 공개 데모는 서버 없는 **정적 브라우저 데모**입니다. 2026-12-06 Vercel 팀(`ryushin0s-projects`, Hobby)이 무료 사용량 초과로 2027-01-05까지 일시 중지되어 Cloudflare로 옮겼습니다. 처음에는 Cloudflare Workers 무료 요금제(요청당 CPU 10ms, 시작 1초, 메모리 128MB)를 검토했지만, 서버 쪽에서 메모리 PGlite를 만들고 쿼리 한 번 하는 데만 CPU가 약 2.6초 들어(다른 저장소에서 잰 값) 무료 한도 안에서 돌 수 없어 브라우저 데모로 다시 짰습니다.

### 정적 데모의 구조

- `NEXT_PUBLIC_STATIC_DEMO=1`로 빌드하면 두 앱의 `next.config.ts`가 `output: "export"`로 바뀌어 `out/`에 정적 파일을 만듭니다. 서버 빌드(`yarn build`)와 서버 코드는 그대로입니다.
- 라우트는 `src/app/**/*.demo.tsx`·`*.demo.ts`만 고릅니다(`pageExtensions`). 가져오기는 `x.demo.ts`가 있으면 `x.ts` 대신 씁니다(`turbopack.resolveExtensions`):
  - `shared/api/server.demo.ts`: 같은 게이트웨이(`createLocalGateway`)를 브라우저 PGlite로 부르고, 로그인 토큰은 쿠키 대신 localStorage에 둡니다.
  - `**/api/*actions.demo.ts`: 서버 액션 대신 같은 서비스를 브라우저에서 부릅니다(`revalidatePath` 대신 `invalidateDemo()`, `redirect` 대신 `navigateDemo()`).
  - `packages/core/src/db/client.demo.ts`(IndexedDB PGlite, WASM·데이터는 `public/pglite/`에서 받음), `auth/password.demo.ts`(Web Crypto SHA-256), `auth/token.demo.ts`(서명 없는 데모 토큰), `seed/ids.demo.ts`(서버와 같은 시드 id).
  - 마크다운 파이프라인은 `packages/markdown/src/index.demo.ts`(server-only 표시 없음)로 브라우저에서 돕니다.
- 화면은 서버 본문(`export async function XxxBody`)을 그대로 쓰고, `*-demo-page.tsx`가 브라우저에서 그 함수를 불러 그립니다(`shared/ui/demo-async.tsx`의 `DemoAsync`). 본문에는 `"use no memo"`를 두어 React Compiler가 함수 호출을 메모하지 않게 합니다.
- 응답 헤더는 빌드 뒤 `scripts/pages-files.mjs`가 `out/_headers`로 만듭니다. 서버 빌드와 같은 보안 헤더(`@unravel/config/security-headers`)에 브라우저 PGlite가 WASM을 컴파일할 `'wasm-unsafe-eval'`만 더하고, 채점 워커(`/judge/worker.js`)와 Storybook은 서버 빌드와 같은 따로 된 헤더를 씁니다.
- 동적 주소(`/problems/<slug>`, `/company/<id>`, `/tests/<attemptId>`, 백오피스 `/problems/<id>`)는 자리표시 한 쪽(`_`)만 만들고 `out/_redirects`가 200으로 그쪽을 보여 줍니다. 화면은 주소창에서 id를 읽습니다. 같은 층의 고정 화면(`/company/new/`, `/problems/new/`)은 먼저 자기 자신으로 보냅니다(Pages는 `_redirects`를 정적 파일보다 먼저 적용).

## 환경 변수(이름만, 예시는 `.env.example`)

| 이름                                           | 쓰는 곳             | 운영(공개 데모) 값                                                                        |
| ---------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_DEMO`                             | 두 앱(빌드 때 박힘) | `1`(둘러보기 버튼·데모 안내·초기화 버튼)                                                  |
| `NEXT_PUBLIC_STATIC_DEMO`                      | 두 앱(빌드 때 박힘) | `1`(정적 브라우저 데모로 내보냄, `build:static` 스크립트가 넣음)                          |
| `NEXT_PUBLIC_WEB_URL`, `NEXT_PUBLIC_ADMIN_URL` | 두 앱               | 두 화면 사이 링크용 운영 주소(`build:static` 스크립트가 `*.pages.dev` 주소를 넣음)        |
| `DATABASE_URL`, `API_URL`                      | 두 앱               | 두지 않음(브라우저 PGlite 시드). 서버 모드에서 두면 PostgreSQL이나 NestJS API를 거침      |
| `JWT_SECRET`(비밀값)                           | 서버                | 데모는 비움(공개 데모 키). 데모가 아닌 운영은 32자 이상 필수, 없으면 서버가 시작하지 않음 |
| `PORT`, `CORS_ORIGINS`                         | NestJS API          | 로컬·별도 서버에서만                                                                      |

비밀값은 `NEXT_PUBLIC_*`에 넣지 않고 커밋하지 않습니다. 환경 변수를 바꾸면 Turborepo의 빌드 캐시 키(`turbo.json`의 `build.env`)에 들어 있는 값인지 확인합니다.

## 배포 전 확인

1. `yarn check`(= `check:static` + `check:e2e`)가 통과하는지. 공개 저장소라 PR의 GitHub Actions(`.github/workflows/ci.yml`)도 같은 검사를 돌립니다(문서만 바뀐 PR은 무거운 단계를 건너뜀). CI는 서버 빌드를 검사하고, 정적 데모는 아래 배포 뒤 확인으로 봅니다.
2. 버전을 올렸다면 루트와 모든 앱·패키지 `package.json`, README 배지, `CHANGELOG.md`가 맞는지, `CHANGELOG.md`를 고쳤다면 `yarn workspace @unravel/web releases`를 다시 돌려 `releases.generated.ts`를 함께 커밋했는지.
3. DB 스키마나 NestJS 컨트롤러를 바꿨다면 생성 파일(`drizzle/`, `migrations.generated.ts`, `openapi.json`, `api-paths.generated.ts`)이 함께 커밋됐는지.
4. 서버 액션·서버 본문을 바꿨다면 같은 이름의 `.demo` 모듈·`*-demo-page.tsx`도 맞췄는지. 로컬에서 `yarn build:static` 뒤 `npx --yes wrangler@4.161.0 pages dev apps/web/out`으로 띄워 `STATIC_WEB_URL`로 `yarn workspace @unravel/web test:e2e:static`을 돌려 볼 수 있습니다.

## 배포

`main`에 푸시(병합)되면 `.github/workflows/deploy.yml`이 `yarn deploy:pages`를 돌립니다. 저장소 시크릿 `CLOUDFLARE_API_TOKEN`(Pages 편집 권한)·`CLOUDFLARE_ACCOUNT_ID`를 쓰고, 없으면 무엇이 없는지 알리고 실패합니다. GitHub `production` 환경은 `main`에서만 쓸 수 있습니다. 손으로 올릴 때는 Actions에서 Deploy를 `main`으로 실행하거나(다른 브랜치를 고르면 작업이 건너뛰어져 운영에 올라가지 않음), 이 Mac에서 `main`을 받아 올립니다(wrangler는 `wrangler login` OAuth).

```bash
git switch main && git pull --ff-only
yarn install --immutable
yarn deploy:pages   # = yarn build:static → wrangler pages deploy apps/web/out·apps/admin/out --branch main
```

- Pages 프로젝트를 새로 만들 때는 `wrangler pages project create` 대신 Cloudflare API(`POST /accounts/<계정>/pages/projects`, `{"name":"unravel-web-ryushin01","production_branch":"main"}`)를 씁니다.
- 배포에 비밀값은 필요 없습니다(데모 데이터와 토큰은 모두 방문자 브라우저 안에 있음).

## 배포 뒤 확인

- 유저 웹·백오피스·Storybook 주소가 200인지 `curl -sI <주소>`로 확인하고, `curl -sI https://unravel-web-ryushin01.pages.dev/`에 `content-security-policy`(`'wasm-unsafe-eval'` 포함)·`x-frame-options: DENY`가 붙는지 봅니다.
- `yarn workspace @unravel/web test:e2e:static`(운영 주소 기본값, 1.9.2부터 Deploy 워크플로가 배포 직후 자동으로 돌리고 실패하면 `e2e-static-results` 아티팩트를 남김): 둘러보기 로그인, 문제 풀이·제출, 코딩 테스트 만들기·응시, 백오피스 문제 편집·공개 전환, 데모 초기화, 보안 헤더와 axe.
- 릴리스: 태그·GitHub 릴리스 `vX.Y.Z`(대상은 병합 커밋 전체 SHA, 본문은 CHANGELOG의 해당 절).

## 서버·DB 변경

**`apps/api/`, `apps/web/src/app/api/` 서버 라우트, `packages/core/drizzle/`(과 `src/db/schema.ts`)를 바꾸는 PR은 배포 전 대표 승인 대상입니다.** PR 본문에 무엇이 바뀌는지, 지워지는 데이터가 있는지, 되돌리는 방법을 적습니다. `yarn db:migrate`를 운영 DB에 돌리는 일은 PR 승인과 별개로 직전에 한 번 더 승인을 받습니다.

지금 공개 배포는 정적 데모라 운영 DB와 서버가 없습니다. 아래는 서버 모드로 운영할 때의 절차입니다.

### 마이그레이션 만들기

1. `packages/core/src/db/schema.ts`를 고치고 `yarn db:generate`를 돌립니다. `drizzle/<번호>_<이름>.sql`·`drizzle/meta/`와 `src/db/migrations.generated.ts`가 생기며 모두 함께 커밋합니다. 이미 있는 SQL은 고치지 않습니다.
2. 생성된 SQL을 읽고, 데이터를 옮겨야 하면 `packages/core/src/db/migrations.test.ts`처럼 예전 데이터로 시험을 더합니다.
3. `yarn workspace @unravel/core test`로 PGlite에서 처음부터 적용되는지 봅니다.

### 적용 시점

| 대상                | 적용                                                                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 운영 PostgreSQL     | **손으로** `yarn db:migrate`. 서버도 배포 워크플로도 스스로 적용하지 않음(`packages/core/src/db/client.ts`)                             |
| 메모리 PGlite(로컬) | 서버가 켜질 때마다 처음부터 자동 적용                                                                                                   |
| 공개 데모(브라우저) | 처음 방문할 때만 자동 적용. 이미 방문한 브라우저는 옛 스키마로 남으므로 **데모 데이터 초기화**를 눌러야 함(`client.demo.ts`의 `open()`) |

### 적용 전 확인

- [ ] 대표 승인을 받았습니다
- [ ] 운영 DB를 백업했습니다. 예: `pg_dump "$DATABASE_URL" -Fc -f unravel-<날짜>.dump`(운영 DB가 없어 실제로 해 본 적은 없음)
- [ ] `DATABASE_URL`이 운영 DB를 가리킵니다. 비어 있으면 `postgres://localhost:5432/unravel`에 적용합니다(`packages/core/drizzle.config.ts`)
- [ ] 직전 서버 코드가 바뀐 스키마에서도 돕니다(되돌릴 때 필요)

### 운영에 적용

`yarn db:migrate`를 먼저 돌리고, 그다음 새 서버 코드를 올립니다. 적용 기록은 DB의 `drizzle.__drizzle_migrations` 표에 남습니다.

### 마이그레이션 되돌리기

되돌리기용(down) 마이그레이션은 없습니다. **앞으로 고칩니다.**

1. 먼저 직전 서버 코드로 돌아갑니다. 스키마는 바뀐 채 남습니다.
2. `schema.ts`를 바로잡고 `yarn db:generate`로 새 마이그레이션을 만들어 같은 절차(승인 → 적용)로 올립니다. 적용한 SQL 파일이나 `__drizzle_migrations`의 줄을 지우지 않습니다.
3. 데이터가 지워졌으면 백업을 새 DB에 되돌린 뒤 `DATABASE_URL`을 바꿉니다: `pg_restore --no-owner -d "<새 DB 주소>" unravel-<날짜>.dump`.

## 되돌리는 방법(서버 모드·Vercel)

Vercel 팀 일시 중지가 풀리는 2027-01-05 이후 서버 모드로 되돌리려면:

- 마지막 Vercel 판은 태그 `v1.7.1`입니다. 그 커밋의 두 앱 `vercel.json`(`main`만 배포)을 되살리면 Vercel 프로젝트 `unravel-web`·`unravel-admin`(팀 `ryushin0s-projects`, 루트 폴더 `apps/web`·`apps/admin`, 환경 변수 `NEXT_PUBLIC_DEMO=1`·`NEXT_PUBLIC_WEB_URL`·`NEXT_PUBLIC_ADMIN_URL`)이 다시 `main`을 배포합니다: `git checkout v1.7.1 -- apps/web/vercel.json apps/admin/vercel.json`.
- 서버 모드 코드는 그대로 있으므로 빌드는 `yarn turbo run build --filter=<앱>`(정적 데모 플래그 없이)입니다. Vercel 운영 주소(`*-ryushin01.vercel.app`)로 돌아가면 `NEXT_PUBLIC_WEB_URL`·`NEXT_PUBLIC_ADMIN_URL`과 `apps/web/src/shared/config/site.ts`·`apps/admin/src/_app/layout/root-layout.tsx`의 기본 주소, 문서의 주소를 함께 바꿉니다.
- 다른 Node 서버에 올리려면 같은 서버 빌드를 `yarn next start`로 띄웁니다. 데이터는 `DATABASE_URL`(PostgreSQL)이나 `API_URL`(NestJS)을 두지 않으면 메모리 PGlite 시드입니다.

## 제한

- 정적 데모의 데이터는 방문자 브라우저(IndexedDB)마다 따로라, 다른 브라우저에서는 바꾼 내용이 보이지 않습니다. 처음 방문 때 PGlite 파일(약 15MB, `/pglite/*`는 하루 캐시)을 받습니다.
- Cloudflare Pages 무료 요금제: 파일 하나 25MiB, 배포당 파일 2만 개(지금 유저 웹 약 650개), 한 달 빌드 500회(이 저장소는 로컬 빌드라 쓰지 않음).
- NestJS API를 따로 운영하려면 `yarn workspace @unravel/api build`로 만든 한 파일 번들을 Node 24 이상에서 돌리고 `DATABASE_URL`·`JWT_SECRET`·`CORS_ORIGINS`를 넣습니다. 이 저장소에는 그 배포가 없습니다.
- 번들 분석: 앱마다 `yarn analyze:web`·`yarn analyze:admin`(webpack 빌드, 결과 `apps/<앱>/.next/analyze/*.html`). 기본 빌드(Turbopack)에는 영향이 없고, Turbopack 번들은 앱 폴더에서 `yarn next analyze`로도 볼 수 있습니다.
