# 공개 데모

- 유저 웹: https://unravel-web-ryushin01.vercel.app/ (Vercel 프로젝트 `unravel-web`)
- 백오피스: https://unravel-admin-ryushin01.vercel.app/ (Vercel 프로젝트 `unravel-admin`)
- Storybook: https://unravel-web-ryushin01.vercel.app/storybook/index.html

## 켜는 방법

- 두 프로젝트 모두 빌드 환경 변수 `NEXT_PUBLIC_DEMO=1`로 데모 모드입니다. 데모 모드에서만 **학습자로 둘러보기**·**기업 담당자로 둘러보기**(유저 웹)와 **운영자로 둘러보기**(백오피스), 위쪽 데모 안내와 **데모 데이터 초기화** 버튼이 보입니다.
- `NEXT_PUBLIC_WEB_URL`·`NEXT_PUBLIC_ADMIN_URL`은 두 화면 사이 링크입니다.
- 데모 모드가 꺼지면 둘러보기 로그인은 서버에서 거절되고(`demoLogin`), 이메일·비밀번호 로그인만 됩니다.

## 데이터

- `DATABASE_URL`·`API_URL`을 두지 않으므로 서버리스 인스턴스마다 메모리 PGlite에 시드를 넣어 씁니다. 실제 DB 접속 정보·유료 키·`.env` 값은 넣지 않았습니다.
- JWT는 데모 전용 공개 서명 키로 서명합니다. 데모 시드에만 닿으므로 비밀이 아니며, 데모가 아닌 운영에서는 `JWT_SECRET`이 없으면 서버가 시작하지 않습니다.
- 시드 행(회사·사용자·문제·코딩 테스트·응시)의 id는 이름에서 만든 고정 값이라, 인스턴스마다 따로 시드해도 한 인스턴스의 로그인 토큰과 `/company/<id>` 같은 주소가 다른 인스턴스에서도 같은 행을 가리킵니다. 사용자가 새로 만든 행은 그 인스턴스에만 있습니다.
- 바꾼 내용(제출·노트·코딩 테스트·문제 편집)은 인스턴스가 다시 시작되거나 초기화 버튼을 누르면 사라집니다. 유저 웹과 백오피스는 데이터를 따로 둡니다.

## NestJS API

- NestJS API(`apps/api`)는 서버리스 배포에 올리지 않았습니다. 데모는 같은 서비스(`@unravel/core`)를 Next.js 서버에서 바로 불러 같은 기능을 보입니다. 권한·검증 규칙이 서비스에만 있으므로 두 경로의 동작이 같습니다.
- 로컬에서 `yarn dev:api` 후 웹·백오피스를 `API_URL=http://localhost:4000`으로 띄우면 모든 데이터가 API를 거칩니다(`createHttpGateway`, 응답은 zod로 검증). API가 3초 안에 답하지 않으면 메모리 시드로 대신합니다.

## 시드

- 학습자 3명(한결·다인·민호), 기업 담당자(별빛랩 채용팀), 운영자(운영팀 서윤)
- 공개 문제 12개 + 작성 중 1개(백오피스에서 공개 전환 시연), 지난 14일의 제출, 노트 1개
- 코딩 테스트 2개: 진행 중 `BYEOL1`(지원자 2명 응시 완료), 마감 `STAR26`
