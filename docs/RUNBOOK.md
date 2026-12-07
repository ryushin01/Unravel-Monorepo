# 운영 매뉴얼

공개 데모(유저 웹·백오피스·Storybook)를 운영하다 문제가 생겼을 때의 절차입니다. 상태는 짐작하지 말고 아래 명령 결과로 확인합니다.

## 심각도

| 등급  | 기준                                                                                      | 대응                   |
| ----- | ----------------------------------------------------------------------------------------- | ---------------------- |
| SEV-1 | 운영 주소가 200이 아니거나 모든 화면이 깨짐                                               | 바로 롤백              |
| SEV-2 | 핵심 흐름(둘러보기 로그인·문제 풀이·채점·코딩 테스트 응시·백오피스 문제 편집) 하나가 실패 | 롤백하거나 당일 fix PR |
| SEV-3 | 문구·스타일·특정 화면의 작은 문제                                                         | 다음 PR에서 수정       |

## 먼저 확인할 것

```bash
curl -sI https://unravel-web-ryushin01.pages.dev/ | head -1      # 200인지
curl -sI https://unravel-admin-ryushin01.pages.dev/ | head -1
curl -sI https://unravel-web-ryushin01.pages.dev/storybook/index.html | head -1
gh run list --limit 5                                             # 최근 CI
npx --yes wrangler@4.161.0 pages deployment list --project-name unravel-web-ryushin01
yarn workspace @unravel/web test:e2e:static                       # 배포본 흐름(둘러보기·채점·편집)
```

## 롤백

1. 문제가 생긴 앱의 직전 배포를 Cloudflare 대시보드(Workers & Pages → 프로젝트 → Deployments)에서 운영으로 되돌립니다(Rollback). 또는 직전 태그를 받아 `yarn deploy:pages`로 다시 올립니다.
2. 원인이 된 PR을 되돌리는 revert PR을 만들어 CI 통과 뒤 병합하면 Deploy 워크플로가 올립니다. 직접 `main`에 푸시하지 않습니다.
3. 주소가 200인지, `test:e2e:static`이 통과하는지 다시 확인합니다. 서버 모드(Vercel)로 되돌리는 법은 `DEPLOYMENT.md`.

## 자주 만나는 상황

| 증상                                      | 원인과 조치                                                                                                                                                            |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 병합했는데 배포가 안 올라옴               | Actions의 Deploy 실행 결과와 저장소 시크릿(`CLOUDFLARE_*`)을 확인. Deploy를 수동 실행하거나 `yarn deploy:pages`로 올림                                                 |
| 바꾼 내용이 사라짐, 로그인이 풀림         | 정적 데모의 데이터·로그인은 방문자 브라우저(IndexedDB·localStorage)에만 있음. 다른 브라우저이거나 저장소를 지우면 시드로 돌아가는 정상 동작                            |
| 첫 화면이 "불러오는 중"에서 멈춤          | `/pglite/*`(WASM·데이터) 응답과 CSP의 `'wasm-unsafe-eval'`(`out/_headers`)을 확인. 브라우저 콘솔의 PGlite 오류를 봄                                                    |
| `/company/<id>` 같은 주소가 다른 화면     | `out/_redirects`의 순서(고정 화면 먼저, 자리표시 `_` 나중)를 확인(`scripts/pages-files.mjs`)                                                                           |
| 둘러보기 버튼이 안 보임                   | `NEXT_PUBLIC_DEMO`가 `1`이 아님(빌드 때 박힘). `build:static` 스크립트로 다시 빌드해 배포                                                                              |
| 데모가 아닌 운영에서 서버가 시작하지 않음 | `JWT_SECRET`이 없거나 32자 미만                                                                                                                                        |
| 화면에 "오프라인 데이터로 표시 중"        | `API_URL`이 3초 안에 답하지 않거나 `DATABASE_URL`에 닿지 않아 메모리 시드로 대신하는 중(정상 동작). API·DB 상태 확인                                                   |
| 채점이 멈추거나 시간 초과가 잦음          | 워커는 사례마다 제한 시간 뒤 종료됨. 문제의 `timeLimitMs`·입력 크기를 점검. `/judge/worker.js` 응답 헤더의 CSP가 겹치지 않았는지 확인(`PAGE_HEADER_SOURCE` 예외)       |
| 문제·해설 편집 뒤 목록이 안 바뀜          | 공개 문제 목록은 `'use cache'`(`cacheTag("problems")`, 분 단위). 잠시 뒤 갱신되는지 확인                                                                               |
| Storybook에서 미리보기가 안 뜸            | `/storybook/` 경로의 헤더가 다른 CSP와 겹쳐 `frame-ancestors 'none'`에 막힘. `WEB_PAGE_HEADER_SOURCE`·`STORYBOOK_HEADER_SOURCE` 확인                                   |
| 시각 회귀만 실패                          | Linux(CI)에서만 돌고 기준 이미지가 없으면 CI가 `visual-baseline` 아티팩트로 만듦. 화면을 일부러 바꿨다면 그 화면의 기준 이미지만 지우고 푸시해 새 아티팩트를 받아 커밋 |

## 사후 기록

SEV-1·2는 원인, 영향 시간, 조치, 재발 방지(테스트·검사 추가)를 PR 본문과 `CHANGELOG.md`의 수정 항목에 남깁니다. 버그를 고칠 때는 고치기 전에 실패하는 테스트를 함께 넣습니다.
