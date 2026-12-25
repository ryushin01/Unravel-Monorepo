# 외부 연동

Unravel이 연결하는 것은 데이터베이스와 선택 사항인 NestJS API뿐이며, 둘 다 없어도 모든 화면이 시드로 뜹니다. 외부 CDN·웹 폰트·외부 이미지는 쓰지 않습니다(오프라인 필수).

## 데이터 연결(`gatewayFromEnv()`, `packages/core/src/env-gateway.ts`)

| 환경 변수           | 동작                                                                                                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_URL` 있음      | `createResilientGateway(createHttpGateway(API_URL), 로컬)`. API가 네트워크 오류·3초 시간 초과·5xx면 로컬(메모리 PGlite)로 같은 요청을 다시 하고 1분 동안 로컬을 씁니다. 업무 오류(`AppError`)는 그대로 전합니다 |
| `DATABASE_URL` 있음 | 같은 프로세스에서 PostgreSQL(`postgres`). 3초 안에 닿지 않으면 메모리 PGlite로 대신(`connectWithFallback`)                                                                                                      |
| 둘 다 없음          | 메모리 PGlite + 시드(데모·로컬 개발)                                                                                                                                                                            |

- HTTP 호출은 openapi-fetch로 하고, 경로·타입은 `apps/api/openapi.json`에서 만든 `ApiPaths`를 따릅니다. 응답은 zod 스키마로 다시 검증합니다.
- DB 스키마(`packages/core/src/db/schema.ts`)를 바꾸면 `yarn db:generate`로 SQL(`drizzle/`)과 `migrations.generated.ts`를 만들어 함께 커밋하고, 운영 DB 반영은 `yarn db:migrate`입니다.
- 데이터를 읽는 화면에는 `DataNotice`를 두어 대체 데이터를 쓰는 중이면 "오프라인 데이터로 표시 중"(`role="status"`)을 알립니다. 대체 중에 한 저장·제출은 메모리에만 있고, 연결이 돌아와도 원래 API·DB로 옮겨지지 않습니다(다시 보내는 장치 없음).

## 인증

- 로그인하면 JWT(HS256, 7일)를 httpOnly 쿠키(`unravel_session`, 백오피스 `unravel_admin_session`)에 둡니다. 서버 컴포넌트는 `getSession()`(요청마다 한 번)으로 사용자를 읽습니다. 서명 비밀값은 `JWT_SECRET`(데모가 아닌 운영은 32자 이상 필수)이고, 데모에서는 공개된 데모 서명 키를 씁니다.
- NestJS API는 `Authorization: Bearer <JWT>`로 같은 토큰을 읽습니다.
- 비밀번호는 scrypt(N=16384)로 저장합니다. 둘러보기 로그인(`demoLogin`)은 `NEXT_PUBLIC_DEMO`가 꺼지면 서버에서 거절됩니다.

## 두 앱 사이

- 유저 웹과 백오피스는 데이터를 따로 둡니다(데모에서는 같은 시드에서 시작). `NEXT_PUBLIC_WEB_URL`·`NEXT_PUBLIC_ADMIN_URL`은 두 화면 사이의 링크에만 씁니다.

## 오류 처리 정책

- 서비스는 `AppError(code, message, fieldErrors)`를 던집니다. 서버 액션은 `runAction()`으로 `{ ok, message, fieldErrors }`로 바꾸고, 폼은 `fieldErrors`를 `aria-invalid`·`aria-describedby`로 연결해 오류 요약으로 초점을 옮깁니다. NestJS는 필터가 상태 코드로 바꿉니다.
- 내 제출 기록 조회가 401이면 빈 목록을 보여 줍니다(`/api/submissions`).
