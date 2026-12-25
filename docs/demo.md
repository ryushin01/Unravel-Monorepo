# 공개 데모

- 유저 웹: https://unravel-web-ryushin01.pages.dev/ (Cloudflare Pages 프로젝트 `unravel-web-ryushin01`)
- 백오피스: https://unravel-admin-ryushin01.pages.dev/ (Cloudflare Pages 프로젝트 `unravel-admin-ryushin01`)
- Storybook: https://unravel-web-ryushin01.pages.dev/storybook/

1.8.0부터 공개 데모는 서버 없는 **정적 브라우저 데모**입니다(Vercel 팀 일시 중지로 이전, 구조와 배포는 [DEPLOYMENT.md](../DEPLOYMENT.md)).

## 켜는 방법

- 두 앱 모두 `NEXT_PUBLIC_DEMO=1`·`NEXT_PUBLIC_STATIC_DEMO=1`로 빌드합니다(`yarn build:static`). 데모 모드에서만 **학습자로 둘러보기**·**기업 담당자로 둘러보기**(유저 웹)와 **운영자로 둘러보기**(백오피스), 위쪽 데모 안내와 **데모 데이터 초기화** 버튼이 보입니다.
- `NEXT_PUBLIC_WEB_URL`·`NEXT_PUBLIC_ADMIN_URL`은 두 화면 사이 링크입니다(`build:static` 스크립트가 `*.pages.dev` 주소를 넣음).
- 데모 모드가 꺼지면(서버 모드) 둘러보기 로그인은 서버에서 거절되고(`demoLogin`), 이메일·비밀번호 로그인만 됩니다.

## 데이터

- 서버 모드와 같은 서비스(`@unravel/core`)를 방문자 브라우저 안의 PGlite로 부릅니다. 처음 열 때 PGlite 파일(약 15MB)을 받아 마이그레이션과 시드를 넣고 IndexedDB(`idb://unravel-demo`)에 남기므로, 다시 열면 바꾼 내용이 그대로 있습니다. 새 판에 마이그레이션이 늘었으면 다시 열 때 남은 것만 적용하고(적용 기록은 `demo_migrations` 표), 적용할 수 없거나 배포를 되돌려 DB가 더 새 판이면 처음 상태로 다시 만들고 안내를 띄웁니다. 탭 여러 개를 동시에 열면 한 탭씩 차례로 준비합니다. 실제 DB 접속 정보·유료 키·`.env` 값은 넣지 않았습니다.
- 로그인 토큰은 localStorage에 둡니다. 데이터가 모두 브라우저 안에 있어 서명할 비밀이 없으므로 만료 시각을 담은 서명 없는 데모 토큰을 씁니다(`packages/core/src/auth/token.demo.ts`). 서버 모드는 jsonwebtoken(HS256)을 그대로 쓰고, 데모가 아닌 운영에서는 `JWT_SECRET`이 없으면 서버가 시작하지 않습니다.
- 시드 행(회사·사용자·문제·코딩 테스트·응시)의 id는 이름에서 만든 고정 값이라(`seed/ids.ts`, 브라우저는 같은 값을 내는 `ids.demo.ts`) 서버 모드와 브라우저 데모가 같은 주소(`/company/<id>` 등)를 씁니다.
- **데모 데이터 초기화**는 그 브라우저의 스키마를 비우고 시드 상태로 되돌립니다. 유저 웹과 백오피스는 출처가 달라 데이터를 따로 둡니다(백오피스에서 공개로 바꾼 문제는 유저 웹 데모에 나타나지 않음).

## NestJS API

- NestJS API(`apps/api`)는 공개 데모에 올리지 않았습니다. 브라우저 데모는 같은 서비스를 브라우저에서 바로 불러 같은 기능을 보입니다. 권한·검증 규칙이 서비스에만 있으므로 경로가 달라도 동작이 같습니다.
- 로컬에서 `yarn dev:api` 후 웹·백오피스를 `API_URL=http://localhost:4000`으로 띄우면 모든 데이터가 API를 거칩니다(`createHttpGateway`, 응답은 zod로 검증). API가 3초 안에 답하지 않으면 메모리 시드로 대신합니다.

## 시드

- 학습자 3명(한결·에린·민호), 기업 담당자(별빛랩 채용팀), 운영자(운영팀 서윤)
- 공개 문제 100개(난이도마다 20개) + 작성 중 1개(백오피스에서 공개 전환 시연), 지난 14일의 제출, 노트 1개
- 코딩 테스트 2개: 진행 중 `BYEOL1`(지원자 2명 응시 완료), 마감 `STAR26`
