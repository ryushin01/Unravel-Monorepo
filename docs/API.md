# 서버 인터페이스

서버 쪽 입구는 세 가지입니다. NestJS REST API(`apps/api`), 유저 웹의 Next.js 서버 액션·라우트 핸들러, 백오피스의 서버 액션. 모두 같은 서비스(`@unravel/core`)를 부르므로 권한·검증은 서비스에서 한 번만 정합니다. 서버 액션도 외부에서 직접 호출될 수 있는 POST 엔드포인트이므로 서비스가 다시 검증합니다.

## NestJS REST API(`apps/api`, 포트 4000)

명세는 `apps/api/openapi.json`(`@nestjs/swagger`)이 기준이고, 컨트롤러를 고치면 `yarn workspace @unravel/api openapi`로 이 파일과 `@unravel/domain`의 `ApiPaths` 타입을 다시 만들어 함께 커밋합니다. 인증은 `Authorization: Bearer <JWT>`입니다. 가드는 요청마다 사용자를 붙이기만 하고 막지 않으며, 로그인·역할이 필요한 경로는 서비스(`requireActor`)가 거절합니다.

| 영역              | 경로                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 상태              | `GET /health`                                                                                                           |
| 인증              | `POST /auth/login`, `POST /auth/demo`(데모 모드에서만), `GET /auth/me`                                                  |
| 문제              | `GET /problems`, `GET /problems/{slug}`, `GET /problems/{slug}/cases`, `GET·PUT /problems/{slug}/note`                  |
| 내 기록           | `GET /me/problem-statuses`, `GET /me/stats`, `POST·GET /submissions`, `GET /submissions/{id}`                           |
| 코딩 테스트(기업) | `GET·POST /assessments`, `GET·PATCH /assessments/{id}`                                                                  |
| 응시(지원자)      | `GET /invites/{code}`, `POST /invites/{code}/attempts`, `GET /attempts/{id}`, `POST /attempts/{id}/finish`              |
| 운영(백오피스)    | `GET /admin/stats`, `GET·PUT /admin/problems`, `GET /admin/problems/{id}`, `GET /admin/users`, `GET /admin/submissions` |

오류는 `AppError(code, message, fieldErrors)`이며 NestJS 필터가 상태 코드로 바꿉니다. 응답은 호출하는 쪽(`createHttpGateway`)이 zod 스키마로 다시 검증합니다.

## Next.js 라우트 핸들러

| 앱        | 경로                                  | 내용                                                                                                                              |
| --------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| web       | `GET /api/submissions?problem=<slug>` | 내 제출 기록. 로그인 쿠키로 사용자를 알아보고 `Cache-Control: no-store`, 로그인하지 않았으면 401과 빈 배열(TanStack Query가 부름) |
| web       | `GET /feed.xml`                       | RSS 2.0(공개 문제와 릴리스 소식)                                                                                                  |
| web·admin | `GET /judge/worker.js`                | 채점 워커 스크립트(네트워크를 막는 따로 된 CSP)                                                                                   |

## 서버 액션

모두 `runAction()`으로 `{ ok, message, fieldErrors }` 모양의 결과를 돌려줍니다.

| 앱    | 파일                                           | 액션                                                                                                         |
| ----- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| web   | `features/auth/api/actions.ts`                 | `loginAction`, `demoLoginAction`(데모 모드에서만 성공), `logoutAction`                                       |
| web   | `features/solve/api/actions.ts`                | `fetchCasesAction`(숨은 테스트, 학습자 로그인 필요), `submitAction`(워커 결과 기록, 판정은 서버가 다시 계산) |
| web   | `features/attempt/api/actions.ts`              | `startAttemptAction`(초대 코드로 응시 시작), `finishAttemptAction`                                           |
| web   | `_pages/company-detail/api/status-actions.ts`  | `setStatusAction`(기업 담당자, 진행 중 ↔ 마감)                                                               |
| web   | `_pages/company-new/api/actions.ts`            | `createAssessmentAction`(기업 담당자, 고른 순서대로 출제)                                                    |
| web   | `_pages/problem/api/note-actions.ts`           | `saveNoteAction`(학습 노트)                                                                                  |
| web   | `_pages/company-detail/api/regrade-actions.ts` | `reviewCasesAction`(브라우저 재채점용 사례)                                                                  |
| web   | `features/demo-reset/api/actions.ts`           | `resetDemoAction`(데모 데이터 초기화)                                                                        |
| admin | `features/auth/api/actions.ts`                 | `loginAction`, `demoLoginAction`, `logoutAction`                                                             |
| admin | `_pages/problem-edit/api/*.ts`                 | `saveProblemAction`, `previewMarkdownAction`(서버 마크다운 미리보기)                                         |
| admin | `_pages/submissions/api/regrade-actions.ts`    | `reviewCasesAction`                                                                                          |
| admin | `features/demo-reset/api/actions.ts`           | `resetDemoAction`                                                                                            |
