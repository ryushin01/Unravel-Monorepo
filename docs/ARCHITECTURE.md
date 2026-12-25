# 아키텍처

"어떻게 짰는가"보다 "왜 이렇게 나눴는가"를 적습니다. 폴더와 개별 규칙은 [DEVELOPMENT.md](DEVELOPMENT.md), 호출 순서는 [sequence-diagrams.md](sequence-diagrams.md), 채점 격리는 [judge.md](judge.md), 결정 기록은 [adr/](adr/001-yarn-turborepo-nextjs-fsd.md)에 있습니다.

## 구성

```
브라우저 ── apps/web(유저 웹, :3000)    ┐
브라우저 ── apps/admin(백오피스, :3001) ┴─ api()  ← 데이터 창구(Gateway) 하나
                                          ├─ API_URL 있음   → apps/api(NestJS, :4000) → @unravel/core 서비스
                                          ├─ DATABASE_URL 있음 → 같은 프로세스에서 PostgreSQL
                                          └─ 둘 다 없음      → 메모리 PGlite + 시드
채점: 브라우저 Web Worker(/judge/worker.js) — 서버는 사용자 코드를 실행하지 않음
```

- `apps/web`·`apps/admin`: Next.js 16(App Router, Turbopack, Cache Components, Server Actions, React Compiler). 둘 다 Feature-Sliced Design입니다.
- `apps/api`: NestJS 12 REST API. 공개 데모에는 올리지 않고 로컬·별도 서버용입니다.
- 공개 데모(1.8.0부터, Cloudflare Pages)는 같은 두 앱을 `NEXT_PUBLIC_STATIC_DEMO=1`로 정적 내보내기한 **브라우저 데모**입니다. 화면 → `api()` → `createLocalGateway` → `@unravel/core` 서비스 흐름은 같고, 서버 대신 방문자 브라우저의 PGlite(IndexedDB)가 데이터를 둡니다. 서버 쪽 모듈은 `x.demo.ts`(resolveExtensions)로, 라우트는 `*.demo.tsx`(pageExtensions)로 갈라지며 서버 모드 코드는 바뀌지 않습니다([DEPLOYMENT.md](../DEPLOYMENT.md)).
- `packages/core`: Drizzle 스키마·마이그레이션, 서비스(권한·검증은 여기서만), 인증, 시드, 게이트웨이. `packages/domain`: zod 스키마·타입. `packages/markdown`: 서버 전용 마크다운 파이프라인. `packages/judge`: 채점 워커. `packages/ui`: 토큰·컴포넌트·Storybook. `packages/app`: 두 앱이 함께 쓰는 클라이언트 코드. `packages/config`: tsconfig·보안 헤더.

## 설계 원칙

- **서비스가 규칙의 단일 출처**: 권한(`requireActor`)과 검증(`validate`)은 `@unravel/core` 서비스에만 있고, Next.js 서버 액션과 NestJS 컨트롤러는 같은 서비스를 부르는 얇은 층입니다. 그래서 두 경로의 동작이 같습니다.
- **화면은 창구 하나만 본다**: 화면은 `api()`(각 앱 `shared/api/server.ts`) 하나로 읽고 씁니다. API가 네트워크 오류·3초 시간 초과·5xx면 로컬(메모리 PGlite)로 같은 요청을 다시 하고 1분 동안 로컬을 쓰며, 이때 화면은 "오프라인 데이터로 표시 중"(`role="status"`)을 띄웁니다.
- **서버/클라이언트 경계**: 서버 컴포넌트가 데이터와 마크다운 렌더링(`server-only`)을 맡고, 렌더 결과(React 요소)만 클라이언트 컴포넌트(`StepReveal`·`EditorialReveal`)에 props로 넘깁니다. 클라이언트에서 `@unravel/markdown`을 가져오면 빌드가 실패합니다. 쿠키·검색어·DB를 읽는 부분은 `<Suspense>` 안에 두고, 공개 문제 목록·제목은 `'use cache'`(`cacheLife("minutes")`, `cacheTag("problems")`)입니다.
- **클라이언트 상태는 작게**: 제출 기록은 TanStack Query(`/api/submissions` 라우트 핸들러), 편집기 설정은 js-cookie, 학습 노트 편집은 Tiptap입니다. React Compiler가 켜져 있어 성능만을 위한 `useMemo`·`useCallback`·`memo`를 넣지 않습니다.
- **FSD 층 규칙**: `_app → _pages → widgets → features → entities → shared`, 슬라이스 밖에서는 `index.ts`(서버 전용은 `index.server.ts`)로만 가져옵니다. 라우트(`src/app`)는 다시 내보내기만 합니다. Steiger가 검사합니다.
- **큰 열은 필요할 때만 읽는다**: 숨은 테스트는 문제 하나에 수백 KB가 될 수 있습니다. 목록은 `summaryColumns`, 문제·응시 화면은 `detailColumns`(숨은 테스트는 개수만 DB에서 셈), 제출·노트는 `findProblemRef`(id·이름·테스트 수)만 읽고, 숨은 테스트 본문은 채점할 때(`getJudgeCases`)와 백오피스 편집에서만 읽습니다.
- **같은 규칙은 한 곳에**: 서버 액션의 결과 모양(`ActionResult`·`runAction`), 날짜·비율 적기, 클래스 이름 잇기 같은 되풀이는 패키지로 모았습니다(목록은 [DEVELOPMENT.md](DEVELOPMENT.md) "공용 도우미"). 정적 데모용 모듈(`x.demo.ts`)도 같은 도우미를 써서 서버 모드와 갈라지지 않습니다.
- **채점은 브라우저에서**: 사용자 코드는 네트워크가 막힌 Web Worker에서만 실행하고, 서버는 사례별 결과를 받아 판정을 다시 계산합니다. 기록된 결과는 검토자가 브라우저에서 다시 채점해 확인합니다.
- **오프라인·데모 우선**: `.env` 없이 clone → install → dev/build만으로 모든 화면이 시드로 뜹니다. 글꼴·아이콘·채점 워커는 저장소 안에 있습니다.

## 품질 게이트

`yarn check` = `check:static`(Biome·Stylelint·Steiger, 타입, Jest와 커버리지 기준) + `check:e2e`(빌드 → size-limit → Playwright(흐름·axe·모바일·오프라인·Storybook·시각 회귀) → Lighthouse CI). 기준은 올리기만 하고 내리지 않습니다.
