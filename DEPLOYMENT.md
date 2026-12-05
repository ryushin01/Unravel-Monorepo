# 배포

## 환경

| 환경                | 주소                                                          | 내용                                                                        |
| ------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| 유저 웹(공개 데모)  | https://unravel-web-ryushin01.vercel.app/                     | Vercel 프로젝트 `unravel-web`(루트 폴더 `apps/web`)                         |
| 백오피스(공개 데모) | https://unravel-admin-ryushin01.vercel.app/                   | Vercel 프로젝트 `unravel-admin`(루트 폴더 `apps/admin`)                     |
| Storybook           | https://unravel-web-ryushin01.vercel.app/storybook/index.html | 유저 웹 빌드에 함께 실림(`apps/web/scripts/copy-storybook.mjs`)             |
| 미리보기            | 없음                                                          | 두 앱의 `vercel.json`이 `main`만 배포하고 PR 미리보기는 끕니다              |
| NestJS API          | 올리지 않음                                                   | 서버리스 데모는 같은 서비스(`@unravel/core`)를 Next.js 안에서 바로 부릅니다 |

팀은 `ryushin0s-projects`입니다. 빌드 명령은 루트에서 `yarn turbo run build --filter=<앱>`이고, 모노레포의 `enableAffectedProjectsDeployments`로 바뀌지 않은 앱의 배포는 건너뜁니다.

## 환경 변수(이름만, 예시는 `.env.example`)

| 이름                                           | 쓰는 곳             | 운영(공개 데모) 값                                                                        |
| ---------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_DEMO`                             | 두 앱(빌드 때 박힘) | `1`(둘러보기 버튼·데모 안내·초기화 버튼)                                                  |
| `NEXT_PUBLIC_WEB_URL`, `NEXT_PUBLIC_ADMIN_URL` | 두 앱               | 두 화면 사이 링크용 운영 주소                                                             |
| `DATABASE_URL`, `API_URL`                      | 두 앱               | 두지 않음(메모리 PGlite 시드). 두면 PostgreSQL이나 NestJS API를 거침                      |
| `JWT_SECRET`(비밀값)                           | 서버                | 데모는 비움(공개 데모 키). 데모가 아닌 운영은 32자 이상 필수, 없으면 서버가 시작하지 않음 |
| `PORT`, `CORS_ORIGINS`                         | NestJS API          | 로컬·별도 서버에서만                                                                      |

비밀값은 `NEXT_PUBLIC_*`에 넣지 않고 커밋하지 않습니다. 환경 변수를 바꾸면 Turborepo의 빌드 캐시 키(`turbo.json`의 `build.env`)에 들어 있는 값인지 확인합니다.

## 배포 전 확인

1. `yarn check`(= `check:static` + `check:e2e`)가 통과하는지. 공개 저장소라 PR의 GitHub Actions(`.github/workflows/ci.yml`)도 같은 검사를 돌립니다(문서만 바뀐 PR은 무거운 단계를 건너뜀).
2. 버전을 올렸다면 루트와 모든 앱·패키지 `package.json`, README 배지, `CHANGELOG.md`가 맞는지, `CHANGELOG.md`를 고쳤다면 `yarn workspace @unravel/web releases`를 다시 돌려 `releases.generated.ts`를 함께 커밋했는지.
3. DB 스키마나 NestJS 컨트롤러를 바꿨다면 생성 파일(`drizzle/`, `migrations.generated.ts`, `openapi.json`, `api-paths.generated.ts`)이 함께 커밋됐는지.
4. squash로 병합하면 `main` 푸시로 바뀐 앱만 Vercel이 배포합니다.

## 배포 뒤 확인

- 운영 배포가 병합 커밋에서 READY인지.
- 유저 웹·백오피스·Storybook 주소가 200인지 `curl -sI <주소>`로 확인하고 화면이 뜨는지.
- 릴리스: 태그·GitHub 릴리스 `vX.Y.Z`(대상은 병합 커밋 전체 SHA, 본문은 CHANGELOG의 해당 절).

## 제한

- Vercel Hobby는 계정 전체 하루 100회 배포 한도가 있어 버전 단위로 묶어 병합합니다. 한도에 걸리면 병합·릴리스까지만 하고 다음 날 반영합니다(Vercel API `POST /v13/deployments`의 `gitSource`로 다시 걸 수 있음).
- NestJS API를 따로 운영하려면 `yarn workspace @unravel/api build`로 만든 한 파일 번들을 Node 24 이상에서 돌리고 `DATABASE_URL`·`JWT_SECRET`·`CORS_ORIGINS`를 넣습니다. 이 저장소에는 그 배포가 없습니다.
- 번들 분석: 앱마다 `yarn analyze:web`·`yarn analyze:admin`(webpack 빌드, 결과 `apps/<앱>/.next/analyze/*.html`). 기본 빌드(Turbopack)에는 영향이 없고, Turbopack 번들은 앱 폴더에서 `yarn next analyze`로도 볼 수 있습니다.
