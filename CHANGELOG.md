# 변경 기록

이 프로젝트의 모든 주요 변경을 적습니다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.

## [1.12.8] - 2027-01-01

### 추가

- 비밀값 검사(gitleaks 8.30.1, 체크섬 고정)를 CI와 커밋 훅에 넣음. CI는 커밋 기록 전체를, 훅은 커밋할 변경만 봄

### 변경

- 의존성 갱신(Dependabot #91을 ryushin01 커밋으로 다시 만듦): PostCSS 8.5.35
- 백오피스 패키지에서 쓰지 않는 개발 의존성 3개(`@playwright/test`, `@axe-core/playwright`, `@testing-library/user-event`)와 설정이 없어 돌지 않던 `test:e2e` 스크립트를 뺌

## [1.12.7] - 2027-01-01

### 변경

- 의존성 갱신(Dependabot #84~#87·#89를 ryushin01 커밋으로 다시 만듦): Storybook 11, NestJS 12.7.6, `@nestjs/swagger` 12.2.0, postgres 4.4.0, PGlite 0.6.4, Shiki 4.8.3, KaTeX 0.19.4, TanStack Query 5.109.0, Steiger 0.11.1, `@feature-sliced/steiger-plugin` 0.10.0, Biome 2.6.12, Stylelint 18.3.0, Turbo 2.11.18, Vite 8.4.6, `@noble/hashes` 2.5.1. 화면과 기능은 그대로

## [1.12.6] - 2027-01-01

### 보안

- 하위 의존성을 고친 판으로 올림 — `minimatch` 11.0.31(보안 경고가 11.0.25에서 모두 고쳐짐), `glob` 15.0.20, `ws` 8.23.4·7.5.16, `js-yaml` 4.3.3, `tar` 8.2.3. 운영에서 돌아가는 화면과 기능은 그대로

## [1.12.5] - 2026-12-25

### 수정

- 문제 풀이 화면 "글자 크기" 선택 상자의 화살표가 오른쪽 테두리에 붙어 있던 것(간격 3px)을 고침. 공통 선택 상자의 화살표 클래스를 붙여 오른쪽에서 13px 떨어뜨림

## [1.12.4] - 2026-12-25

### 수정

- 공개 데모에 이미 온 적 있는 브라우저가 새 판의 DB 스키마를 받지 못하던 문제: 데모 DB에 적용한 마이그레이션을 적어 두고, 다시 열 때 남은 것만 적용함(방문자가 바꾼 내용은 그대로). 맞출 수 없으면 처음 상태로 다시 만들고 화면에 지워졌다고 알림
- 처음 온 브라우저가 탭 두 개를 동시에 열면 두 탭이 데모 DB를 함께 만들던 것을 한 탭씩 차례로 하게 함(Web Locks). 만들다 만 DB는 다음에 열 때 처음부터 다시 만듦

## [1.12.3] - 2026-12-25

### 변경

- CI: main 보호의 필수 검사(`검사(린트·형식·FSD·타입·단위)`)를 정적 검사와 E2E 결과를 모아 판정하는 작업으로 바꿈. 전에는 정적 검사만 필수라 E2E가 실패한 PR도 병합할 수 있었음(문서만 바뀐 PR은 E2E를 건너뛴 채 통과, 보호 규칙은 그대로)
- 배포: Deploy 워크플로를 `main`에서만 돌게 함. 수동 실행에서 다른 브랜치를 골라도 운영 Pages에 올라가지 않음. Cloudflare 시크릿이 없어 건너뛸 때는 실행 요약에 경고를 남김

### 수정

- "오프라인 데이터로 표시 중" 안내가 대체 중에 바꾼 내용이 서버에 저장되지 않으며 연결이 돌아와도 사라진다는 것을 말하게 함(전에는 "서버가 다시 시작되면"만 적어, API가 1분 뒤 다시 이어질 때 사라지는 경우가 빠져 있었음)

## [1.12.2] - 2026-12-23

### 수정

- 보안 경고(high) parse5 7.x의 잘못된 하위 서로게이트 짝 처리로 인한 서비스 거부(GHSA-wp8c-jm64-5g84): Jest의 jsdom 26이 끌어오는 parse5 7.3.0을 `resolutions`로 8.1.1에 올림(테스트 환경에서만 쓰임, 웹·백오피스 단위 테스트 통과)

## [1.12.1] - 2026-12-23

### 변경

- 의존성: Dependabot 마이너·패치 묶음 31건(#64)을 ryushin01 커밋으로 다시 만들어 넣음. next·@next/bundle-analyzer 16.5.3, @nestjs/common·core·platform-express 12.7.2, @playwright/test 1.66.1, @lhci/cli 0.18.0, @biomejs/biome 2.6.11, @electric-sql/pglite 0.6.3, postgres 4.3.0, shiki 4.6.1, @tiptap/\* 3.35.2, vite 8.4.4, turbo 2.11.17 등
- 서식: Biome 2.6.11이 짧은 유니온 타입을 한 줄로 모으도록 바뀌어 `packages/core/src/errors.ts`·`packages/domain/src/judge.ts` 두 곳을 새 서식으로 맞춤
- API: NestJS 12.7부터 기본 HTTP 어댑터를 동적 `import()`로 찾아 Jest 안에서 "No driver (HTTP) has been selected"로 멈추므로, `createApp`이 `ExpressAdapter`를 직접 넘기도록 바꿈(esbuild 한 파일 묶음에도 확실히 들어감)

## [1.12.0] - 2026-12-14

### 추가

- 학습 흐름: 내 학습 화면에 "다음에 풀 문제"(도전 중인 문제 먼저, 없으면 방금 푼 것과 같은 난이도·태그 먼저)와 태그별 진행(푼 수/전체)을 보여 주고, 문제 화면 아래에 학습자용 "다음으로 풀 문제" 링크를 둠. 이미 읽던 문제 목록과 풀이 상태로만 계산해 DB·API는 그대로(`@unravel/domain`의 `nextProblem`·`tagProgress`)
- 단계별 해설을 펼치거나 처음부터 다시 볼 때 새 단계가 React `<ViewTransition>`으로 나타남(펼치기를 `startTransition`으로 감쌈). 초점은 새 단계 제목이 그려진 뒤 옮기고, 움직임 줄이기를 켠 사람에게는 전환을 끔
- 공용 패키지 `@unravel/app`: 두 Next.js 앱이 똑같이 쓰던 `DemoAsync`·정적 데모 판 번호(`demo`)·`RegradeButton`을 한곳으로. 모듈마다 따로 내보내 번들에는 필요한 것만 들어감

### 변경

- 각 앱의 `shared/api/demo.ts`·`shared/ui/demo-async.tsx`는 `@unravel/app`을 다시 내보내기만 하고, `RegradeButton`은 사례를 받아 오는 함수만 앱이 넘김. 같던 `DemoAsync` 테스트 두 벌을 패키지 하나로 옮김
- E2E 포트(기본 3410~3413)를 `E2E_PORT`로 바꿀 수 있게 `apps/web/e2e/ports.ts` 한곳으로 모음. 다른 세션·프로젝트와 겹칠 때 첫 포트만 주면 됨

## [1.11.0] - 2026-12-08

### 추가

- 문제 목록 정렬: 난이도순(기본)·정답률 높은 순·최근 공개순·제출 많은 순. 정답률이 없는 문제는 맨 뒤
- 학습자는 "내 풀이"로 아직 못 푼 문제·해결한 문제·도전 중인 문제만 거를 수 있음(로그인하지 않으면 보이지 않음)
- 한 쪽에 20문제씩 쪽 나누기(`?page=`, 이전·다음·쪽 번호 링크, 지금 쪽은 `aria-current`). 거르기·정렬을 바꾸면 첫 쪽으로 돌아감

### 변경

- 시각 회귀 CI가 항상 `VISUAL_UPDATE=missing`으로 돌아, 있는 기준 이미지는 비교하고 지운 화면만 새로 만들어 아티팩트로 올림. 화면을 바꾼 PR은 그 화면의 기준 이미지만 지우면 됨

## [1.10.0] - 2026-12-08

### 추가

- 코딩 테스트 만들기: 제목·태그로 문제 찾기, 난이도 거르기, 난이도별 묶음, "고른 문제" 목록에서 위로·아래로·빼기로 출제 순서 정하기. 다섯 개를 고르면 나머지는 막고 안내함. 자바스크립트가 준비되기 전에도 체크박스로 보낼 수 있음

### 변경

- 한 화면에서만 쓰던 만들기 폼·상태 전환을 각 화면 슬라이스(`_pages/company-new`·`_pages/company-detail`)로 옮기고 `features/assessment-manage`를 없앰. 상세 화면 번들에 만들기 폼이 함께 실리던 일이 사라짐
- 컴포넌트마다 따로 두던 화면 읽기 전용 클래스(`srOnly`)를 전역 `visuallyHidden` 하나로 모으고, 믹스인을 덮어쓰던 속성(푸터·코드 블록 초점)을 정리해 CSS를 줄임

## [1.9.2] - 2026-12-08

### 추가

- 배포 워크플로(`deploy.yml`)가 Cloudflare Pages에 올린 뒤 운영 주소에서 배포본 E2E(`test:e2e:static`)를 돌림. 새 판이 피드에 보일 때까지 최대 2분 기다리고, 실패하면 기록(`e2e-static-results`)을 올림. 정적 데모는 CI가 검사하지 않는 경로라 배포 뒤에야 깨진 것을 알던 일을 막음

## [1.9.1] - 2026-12-08

### 변경

- 화면 전환: 문제 목록의 제목과 문제 화면의 제목(h1)에 React `<ViewTransition>`을 달아, 목록과 상세를 오갈 때 제목이 이어지며 움직임. 움직임 줄이기를 켠 사람에게는 전역 스타일(`::view-transition-*`)이 끔
- 최신 React 문법: 응시 타이머(`Countdown`)와 풀이 화면(`SolveWorkspace`)의 Effect를 `useEffectEvent`로 바꿔 의존성 배열 예외(`biome-ignore`)를 없앰. 인트로·첫 화면·지평선 장면의 리스너 정리를 `AbortController` signal 하나로 맞춤
- 문제 조회를 가볍게 함: 문제 화면·응시 화면이 숨은 테스트(문제 하나에 수백 KB)와 참고 풀이를 읽지 않고 개수만 DB에서 셈(`detailColumns`·`findProblemRef`). 문제 하나를 볼 때 제출 합계를 그 문제만 셈. 학습 통계·대시보드 통계·응시 화면은 질의를 함께 보내고 한 번만 훑어 셈
- 되풀이되던 코드를 공용 도우미로 모음: `ActionResult`·`runAction`(core), `formatDateTime`·`percent`·`pad2`(domain), `cx`(ui), `stringParam`·`useStoredNumber`·`homeOf`·`safeNext`(유저 웹), `splitWords`·`splitList`·`renderPreview`(백오피스)
- 응시 화면의 문제 탭에 Home·End 키를 더함(WAI-ARIA 탭 패턴)
- 두 앱·API·공용 패키지 소스의 주석을 줄마다 풀어 쓴 설명 주석으로 새로 씀. 동작은 바뀌지 않음(주석을 뺀 변환 결과가 같음을 파일마다 확인)

### 수정

- 인트로 화면의 '움직임 줄이기' 변화 리스너가 화면을 떠난 뒤에도 남던 문제
- 모범 답안 해설의 흔한 실수·복잡도 설명에서 백틱(`` ` ``)이 글자 그대로 보이던 문제. 백틱으로 감싼 이름을 코드 모양으로 보여 줌(`inlineCode`, 1.9.0의 새 문제 202줄 가운데 70줄에 해당)
- 배포본 E2E(`e2e-static`)가 1.9.0에서 지운 문제를 찾아 실패하던 것을 새 문제로 고침

### 추가

- `packages/core` 테스트: 노트 글자 수 한도, 공개되지 않은 문제로 코딩 테스트 만들기 거절, 초대 코드 모양, 응시 시간이 끝난 뒤의 제출 거절(서버 시각), 새 문제 만들기

## [1.9.0] - 2026-12-08

### 변경

- 시드 문제를 모두 새로 만든 100개로 바꿈(난이도 입문·초급·중급·상급·최상급마다 20개). 전의 50개와 작성 중 문제는 지움. 문제마다 예시 2개·숨은 테스트 5개 이상(경계값·큰 입력 포함), 기준 풀이, 줄마다 주석을 단 JavaScript 모범 답안, 단계별 해설 5단계(문제 다시 읽기·작은 예로 따라가기·풀이 방법 고르기·코드와 복잡도·놓치기 쉬운 경우), 모범 답안 해설(접근·핵심 아이디어·복잡도·흔한 실수)을 갖춤. 모두 직접 만든 원본
- 다루는 주제: 반복문·조건문·문자열(입문), Map·Set·정렬·스택·투 포인터·슬라이딩 윈도(초급), BFS·이분 탐색·누적 합·기본 DP·탐욕법(중급), 다익스트라·유니온 파인드·위상 정렬·최소 신장 트리·트라이·단조 스택/덱·문자열 DP·백트래킹·비트마스크(상급), 세그먼트 트리(느린 갱신)·펜윅 트리·KMP·외판원 DP·볼록 껍질·강한 연결 요소·단절선·이분 매칭·자릿수 DP·구간 DP·행렬 거듭제곱·최소 공통 조상·가운데에서 만나기(최상급)
- 문제를 짧게 적는 틀: 문제마다 달라지는 내용만 `ProblemDraft`로 적고 `buildProblems()`(`problem-sets/shared.ts`)가 완전한 시드 모양으로 펼침. 공개 시각은 난이도와 순번으로 정해져 언제 시드해도 같음(2026-11-01 ~ 11-25, 하루 네 문제)
- 시드 학습 기록·코딩 테스트(`BYEOL1`·`STAR26`)·노트가 새 문제를 가리키도록 고침. 데모 계정·초대 코드는 그대로
- 테스트·E2E·부하 측정 스크립트의 문제 주소와 개수를 새 문제에 맞춤(공개 문제 100개 axe 전수 검사 포함)

### 추가

- `packages/core`에 오류 모으기(`fieldErrorsOf`·`validate`)와 문제 거르기(갈래·검색어)·풀이 상태 테스트를 더함

### 제거

- `problem-sets/markdown.ts`(Tiptap 모양 → 마크다운 변환 도우미)와 `big-inputs.ts`. 새 문제는 처음부터 마크다운으로 쓰고 큰 입력은 난이도 파일 맨 위에서 식으로 만듦

## [1.8.6] - 2026-12-07

### 변경

- 폰트: 유저 웹 영문 제목 글꼴을 Cinzel에서 Bellefair(SIL OFL, 라틴 woff2 16KB, `--u-font-display`)로 바꿈. 로고 글자는 그대로 Cinzel(`--u-font-logo` 토큰 추가). 유저 웹 한글은 나눔휴먼(네이버, 눈누, 받은 woff2 400·700을 고치지 않고 약 340KB씩), 인트로 한글은 Nanum Pen Script(`@fontsource/nanum-pen-script` 한글 조각, SIL OFL, 인트로 영문 League Gothic은 그대로), 백오피스 한글은 카카오 큰글씨(카카오, SIL OFL 1.1, 눈누, 받은 woff2 400·700을 고치지 않고 약 820KB씩), 영문 Geist는 그대로. 모두 한글 글자에만 `unicode-range`

## [1.8.5] - 2026-12-07

### 변경

- 데모 학습자 이름을 "다인"에서 "에린"으로 바꿈(시드 데이터와 데모 문서). 로그인 이메일(`dain@unravel.dev`)은 시드 ID가 이메일에서 만들어지므로 그대로 둠

## [1.8.4] - 2026-12-06

### 변경

- 폰트: 인트로(`/intro`)의 영문 글꼴을 Druk·Supply에서 League Gothic(SIL OFL, 라틴 woff2 10KB)으로 바꾸고 쓰지 않게 된 Druk·Supply 파일을 지움. 눈누 한글 글꼴(성곡 세미세리프·MBC1961·레페리베이스)은 라이선스에 복제·배포 금지가 있어 적용을 보류하고 한글은 기존대로 운영체제 글꼴을 씀

## [1.8.3] - 2026-12-06

### 수정

- 보안: node-gyp가 끌어오는 tar 7.5.24의 경고 20건(high 19·medium 1)을 tar 8.0.2로 고침(`resolutions`). 고친 판은 8에만 있음. node-gyp는 `@parcel/watcher`가 `npm_config_build_from_source=true`일 때만 부르고 fsevents·`@parcel/watcher`는 미리 빌드된 파일을 써서, 설치·빌드에서 node-gyp(와 tar)가 실행되지 않음(GAON·kao와 같은 판단). tar 8은 Node 22 이상이 필요하고 이 저장소는 Node 24

## [1.8.2] - 2026-12-06

### 변경

- 배포 자동화: `main`에 병합되면 `.github/workflows/deploy.yml`이 `yarn deploy:pages`로 두 Pages 프로젝트에 올림. 저장소 시크릿 `CLOUDFLARE_API_TOKEN`·`CLOUDFLARE_ACCOUNT_ID`를 쓰고, 없으면 건너뜀. 이 Mac에서 올리는 방법도 그대로 둠
- 배포 문서(AGENTS·DEPLOYMENT·RUNBOOK)를 자동 배포 기준으로 고침

## [1.8.1] - 2026-12-06

### 고침

- 루트 `yarn build-storybook`이 `@unravel/ui`에 없는 스크립트(`build-storybook`)를 불러 실패하던 것을 실제 스크립트(`build`)로 고침
- 루트 스크립트가 `yarn workspace @unravel/ui <이름>`으로 부르는 스크립트가 ui 패키지에 실제로 있는지 검사하는 시험(`packages/ui/src/package-scripts.test.ts`) 추가. 이전에는 이를 보는 검사가 없어 잡지 못함

## [1.8.0] - 2026-12-06

### 바뀜

- 공개 데모를 Vercel에서 Cloudflare Pages로 옮기고, 서버 없이 도는 **정적 브라우저 데모**로 다시 짰습니다. 2026-12-06 Vercel 팀(Hobby)이 무료 사용량 초과로 2027-01-05까지 일시 중지되었고, Cloudflare Workers 무료 요금제(요청당 CPU 10ms)로는 서버 쪽 PGlite 초기화(쿼리 한 번에 CPU 약 2.6초)를 돌릴 수 없어서입니다. 새 주소: 유저 웹 https://unravel-web-ryushin01.pages.dev/ · 백오피스 https://unravel-admin-ryushin01.pages.dev/ · Storybook `/storybook/index.html`.
- 브라우저 데모는 같은 서비스(`@unravel/core`)를 방문자 브라우저 안의 PGlite(IndexedDB)로 부릅니다. 바꾼 내용은 그 브라우저에 남고 **데모 데이터 초기화**로 시드 상태로 돌아갑니다. 둘러보기 로그인(학습자·기업 담당자·운영자), 문제 풀이·채점·제출 기록·학습 노트, 코딩 테스트 만들기·응시·다시 채점, 백오피스 문제 편집·미리보기·공개 전환·사용자·제출 기록까지 모든 화면 축이 그대로 됩니다.
- 서버 모드(Next.js 서버 렌더링·서버 액션·쿠키·NestJS API·PostgreSQL)는 그대로 둡니다. `NEXT_PUBLIC_STATIC_DEMO=1` 빌드만 라우트를 `*.demo.tsx`(pageExtensions)로, 서버 모듈을 같은 이름의 `*.demo.ts`(turbopack.resolveExtensions)로 갈라 `output: "export"`로 내보냅니다. 화면은 서버 본문(`XxxBody`)을 그대로 쓰고 `DemoAsync`가 브라우저에서 불러 그립니다(본문에 `"use no memo"`).
- 배포: GitHub 연결 자동 배포 대신 병합 뒤 `yarn deploy:pages`(Storybook·두 앱 정적 빌드 → `out/_headers`·`out/_redirects` 생성 → wrangler로 두 Pages 프로젝트에 올림). 보안 헤더는 서버 빌드와 같은 값에 브라우저 PGlite용 `'wasm-unsafe-eval'`만 더했고, 채점 워커·Storybook의 따로 된 헤더도 같게 둡니다.
- 초대 코드 난수를 `node:crypto`의 `randomInt` 대신 Web Crypto(`crypto.getRandomValues`, 고른 분포)로 만들어 서버와 브라우저에서 함께 씁니다.
- 문서: README·AGENTS.md·`DEPLOYMENT.md`(정적 데모 구조, 배포, 서버 모드·Vercel로 되돌리는 법)·`docs/demo.md`·`docs/RUNBOOK.md`·`docs/ARCHITECTURE.md`의 주소와 배포 설명을 새 방식으로 고쳤습니다.

### 추가

- 정적 데모 배포본 E2E(`yarn workspace @unravel/web test:e2e:static`, `playwright.static.config.ts`): 보안 헤더·정적 파일, 학습자·기업 담당자·운영자 흐름, axe, 콘솔 오류 없음. `STATIC_WEB_URL`·`STATIC_ADMIN_URL`로 로컬(`wrangler pages dev`)이나 미리보기 주소에도 돌립니다.
- `DemoAsync`·코어 데모 모듈(시드 id가 서버와 같은지, 데모 토큰·비밀번호, 빌드 중 DB 초기화) 단위 테스트. 정적 데모 연결 코드(`*.demo.ts(x)`·`*-demo-page.tsx`)는 단위 커버리지에서 빼고 배포본 E2E가 확인합니다(기준값은 그대로).

### 제거

- 두 앱의 `vercel.json`(되살리는 법은 `DEPLOYMENT.md`, 마지막 Vercel 판은 `v1.7.1`).

## [1.7.1] - 2026-12-05

### 추가

- 커밋 전 검사: Husky + lint-staged가 바뀐 파일에 Biome(`biome check --write`)와 Stylelint(SCSS)를 돌립니다(`prepare` 스크립트, `.git`이 없는 환경에서도 실패하지 않음).
- 번들 분석: `@next/bundle-analyzer`를 `ANALYZE=true`일 때만 켭니다(`yarn analyze:web`·`yarn analyze:admin`, webpack 빌드). 평소 빌드·번들은 그대로입니다.
- 문서: `SECURITY.md`(Security 탭 비공개 제보), `ROADMAP.md`, `DEPLOYMENT.md`, `docs/ARCHITECTURE.md`·`API.md`·`INTEGRATION.md`·`DESIGN_SYSTEM.md`·`RUNBOOK.md`, `docs/adr/001`, PR 템플릿, README CI 배지(`main` 기준)

### 수정

- 인트로 머리글·바닥글 숨김 선택자(`intro.module.scss`)가 순수 전역 선택자라 webpack 빌드(번들 분석)에서 "pure" 검사에 막히던 문제를 지역 클래스(`:global(body):has(.intro)`)를 넣어 고쳤습니다. 화면 동작은 같습니다.

## [1.7.0] - 2026-12-05

### 추가

- 유저 웹 인트로 화면(`/intro`): CSS Design Awards 'Moment Zero'(Locomotive)의 첫 화면을 따라 만들었습니다. 별이 흩어진 어두운 우주에 돌아가는 지구(캔버스 2D로 지도를 구에 입히고 지진 점·테두리 눈금·경위선을 더함), 큰 제목, 양옆으로 퍼지는 선, 맨 아래 가운데 START 고리 버튼이 있고 START를 누르면 기존 메인 화면(`/`)으로 갑니다. 원본 글꼴(Druk·Supply)과 지도·고리 이미지는 사용 허락을 받아 저장소(`apps/web/public/intro`)에 넣어 오프라인에서도 뜹니다. 움직임 줄이기를 켜면 연출·회전이 멈추고, 본문 바로가기·키보드 초점·고유한 제목을 갖췄습니다. 검색에는 내놓지 않고(noindex, 정식 주소는 `/`) 사이트맵에도 넣지 않았습니다. 들어가는 길은 바닥글의 "인트로" 링크이고, `/`는 정적·색인 그대로입니다(첫 방문 자동 이동 없음).

### 바뀜

- 번들 기준을 새 화면만큼 올렸습니다(`.size-limit.json`, 사용자 승인 2026-12-05): 유저 웹 클라이언트 JS 341 → 344 kB(인트로 장면 캔버스 코드 약 1.2 kB 증가), 유저 웹 CSS 12 → 13 kB(인트로 글꼴 선언·연출 약 0.7 kB 증가). 글꼴·이미지 파일은 번들에 들어가지 않고 `public/intro`에서 따로 내려갑니다.

## [1.6.4] - 2026-12-05

### 수정

- 보안: katex를 0.16.47에서 0.19.1로 올려 Dependabot 경고(낮음, GHSA-238p-pmpm-9mq7, 0.18.2에서 고침)를 고쳤습니다. rehype-katex 7.0.1이 요구하는 `katex ^0.16.0`도 루트 `resolutions`로 0.19.1을 쓰게 하고, katex가 자체 타입을 갖게 되어 `@types/katex`를 뺐습니다. 수식 설정은 `trust: false`·`strict: "ignore"` 그대로라 0.19의 strict 변경은 영향이 없습니다.
- 마크다운 정화 허용 목록(`packages/markdown/src/schema.ts`)을 KaTeX 0.18의 클래스 이름 변경에 맞췄습니다. 접두사가 붙은 이름(`base` → `katex-base`, `strut` → `katex-strut`, `sizing`·`rule`·`tag`·`vbox`·`thinbox` 등)은 기존 `katex-*` 규칙이 받으므로 옛 이름과, KaTeX가 더는 내지 않는 이름(`thinspace`·`mathdefault`·`textnormal` 등)을 허용 목록에서 뺐습니다.
- 수식: 0.16 때부터 정화에서 지워져 KaTeX CSS가 닿지 않던 클래스를 허용했습니다. `\overline`·`\underline`의 줄(`overline-line`·`underline-line`)이 보이지 않던 것, 첨자 세로 배치 보정(`vlist-t2`)·`\,` 같은 간격 보정(`katex-fix`)·줄바꿈 금지(`nobreak`)가 빠지던 것을 고쳤고, 이를 확인하는 테스트를 더했습니다. 그 밖에 KaTeX CSS가 모양을 주는 새 이름(`mathsfit`·`textfrak`·`cd-*`·`angl` 등)도 더했습니다.
- Storybook 마크다운 고정 데이터(`markdown.generated.json`)를 새 파이프라인 결과로 다시 만들었습니다.

### 남은 것

- tar의 나머지 경고 19건(8.0.0에서 고침)은 그대로입니다. tar는 Yarn이 네이티브 모듈 패키지(fsevents·@parcel/watcher·node-addon-api)에 붙이는 node-gyp(13.1.0, 최신, `tar ^7.5.7`)만 씁니다. tar 8을 강제해 보니 node-gyp가 Node 헤더를 내려받아 푸는 기본 경로에서 `TypeError: extract needs input or file`로 깨졌습니다(tar 8은 스트림을 돌려주던 `extract()`를 없앰). 이 저장소의 설치에서는 node-gyp가 실행되지 않습니다(세 패키지 모두 미리 빌드된 결과를 쓰고, @parcel/watcher는 `npm_config_build_from_source=true`일 때만 빌드). node-gyp가 tar 8을 받으면 올립니다.

## [1.6.3] - 2026-12-05

### 수정

- 보안: 개발 도구 하위 의존성의 Dependabot 경고를 고쳤습니다. 루트 `package.json`의 `resolutions`와 범위 안 갱신(`yarn up -R`)으로 cross-spawn 7.0.6 → 7.1.2(GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh), glob 10.5.0·13.0.7·14.0.6 → 14.0.7(GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c), minimatch 9.0.9·10.2.6·11.0.9 → 11.0.10(GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4), esbuild 0.18.20 → 0.25.12(drizzle-kit의 @esbuild-kit, GHSA-67mh-4wv8-2f99), tar 7.5.23 → 7.5.24(GHSA-ph3c-p786-j4rp), ws 8.23.0 → 8.23.1. 화면·API·DB 동작은 그대로입니다.
- 테스트: 유저 웹의 분기 커버리지가 피드에 실린 변경 기록 글의 문자에 따라 달라져(새 버전 항목을 더하자 52.13 → 51.9%로 기준 미달) 피드 XML 문자 거르기의 모든 문자 범위(탭·줄바꿈·사설 영역·보충 평면·범위 밖 문자)를 직접 확인하는 테스트를 더했습니다.

### 남은 것

- tar의 나머지 경고(8.0.0에서 고침): tar는 Yarn이 네이티브 모듈 빌드용으로 붙이는 node-gyp(13.1.0, 최신)만 쓰고, node-gyp가 `tar ^7`을 요구합니다. tar 8은 API를 새로 만든 판이라 강제하면 node-gyp가 깨지므로 node-gyp가 tar 8을 받을 때 올립니다.
- katex(낮음, 0.18.2에서 고침): 0.17·0.18이 내부 클래스 이름을 바꾸는 호환성 변경이라 마크다운 정화 허용 목록(`packages/markdown/src/schema.ts`)과 수식 화면을 함께 손봐야 해 따로 올립니다.

## [1.6.2] - 2026-11-27

### 추가

- 커버리지 기준(Jest 내장, V8): 로직 계층(채점·마크다운 파이프라인·도메인)과 core 게이트웨이 네 파일은 80% 미만이면 실패, 나머지 패키지는 지금 측정값을 기준선으로 걸었습니다. CI가 패키지별 커버리지 표를 `$GITHUB_STEP_SUMMARY`에 씁니다.
- 테스트: HTTP 게이트웨이(openapi-fetch) 전 경로와 오류 변환, 환경 변수별 게이트웨이 선택과 API·DB 대체, 채점 실행기의 오류·응답 이상·워커 오류·취소.
- 시각 회귀(Playwright `toHaveScreenshot`): 유저 웹·백오피스 주요 화면(데스크톱·모바일)과 Storybook 모든 스토리. 기준 이미지는 CI(ubuntu)에서 만든 것만 둡니다.
- 접근성: 공개 문제 50개마다 설명·모든 단계·모범 답안 해설을 axe로 검사(`a11y.spec.ts`).
- 성능: size-limit(클라이언트 JS·CSS, brotli, 지금 측정값), Lighthouse CI(유저 웹 3쪽·백오피스 로그인, 결과는 파일로만), 로컬 전용 NestJS API 부하 측정 `yarn perf:api`(autocannon).
- `yarn check`(= `check:static` + `check:e2e`): CI와 같은 검사를 로컬에서 한 번에 돌립니다. CI가 같은 스크립트를 부릅니다.

### 바뀜

- CI: Yarn·Turborepo 로컬 캐시·`.next/cache`·Playwright 브라우저 캐시, 문서만 바뀐 PR은 무거운 단계 건너뛰기, 빌드 한 번을 번들 크기·E2E·Lighthouse가 다시 씀, 실패할 때만 리포트·차이 이미지·Lighthouse 결과를 올림(7일 보관). 이전 실행 취소(`concurrency`)는 그대로입니다.

### 수정

- 문제 목록(유저 웹·피드·사이트맵·백오피스)이 숨은 테스트·해설 같은 큰 jsonb 열까지 읽어 느리던 것을, 목록에 필요한 열만 읽게 고쳤습니다. 로컬 부하 측정에서 `GET /problems`가 초당 3건 → 300건 이상으로 빨라졌습니다.

## [1.6.1] - 2026-11-27

### 수정

- API·DB가 끊겨 내장 시드로 대신할 때 "오프라인 데이터로 표시 중" 안내가 빠졌던 화면에 안내를 더했습니다: 유저 웹 코딩 테스트 응시(`/tests`)·새 코딩 테스트(`/company/new`)·없는 쪽, 백오피스 새 문제·없는 쪽.

### 바뀜

- 오프라인 E2E(`offline.spec.ts`)를 모든 화면으로 넓혔습니다. 로컬 실행(`.env`·DB·API 없음)과 배포본에서 API·DB가 끊긴 경우 두 환경 모두에서, 브라우저의 localhost 밖 요청을 끊은 채 유저 웹·백오피스의 모든 라우트와 주요 상태(풀이·채점·제출·해설·노트·코딩 테스트 응시·결과·다시 채점·백오피스 미리보기·검증)를 돌며 내용과 axe(WCAG 2.2 AA)를 확인하고, 수식(KaTeX) 글꼴이 같은 주소에서 불러와지는지 봅니다.
- README '오프라인 동작'에 검사 범위를 적었습니다.

## [1.6.0] - 2026-11-27

### 추가

- 시드 문제를 30개에서 50개(난이도마다 10개)로 늘렸습니다. 새 20문제는 직접 쓴 원문이고 처음부터 마크다운(표·수식·코드 블록)으로 썼습니다.
  - 입문: 겹친 천 조각(기하 기초), 땀 줄여 적기(문자열 압축), 바늘 길 따라가기(시뮬레이션), 조각천 둘레(격자)
  - 초급: 목표 길이를 채우는 가장 짧은 구간(슬라이딩 윈도), 떨어진 천 조각 세기(BFS/DFS 격자), 같은 글자 실패 묶기(해시), 목표 길이 고르기(백트래킹)
  - 중급: 염색 공방 가는 길(다익스트라), 공정 단계 수(위상 정렬 + DP), 이름표 앞부분 찾기(트라이), 몇 가지 색만 쓴 가장 긴 띠(가변 슬라이딩 윈도)
  - 상급: 뱃길 공방 잇기(최소 신장 트리, 프림 O(n²)), 가장 느슨한 구간(세그먼트 트리), 서로 다른 무늬 조각(롤링 해시), 장인에게 일 나누기(비트 DP)
  - 최상급: 무료 통행권(상태 공간 다익스트라), 염색 일괄 작업(지연 전파 세그먼트 트리), 말뚝 울타리 넓이(볼록 껍질), 가장 다른 두 실패 번호(이진 트라이 XOR)
- 문제마다 예시 2개 이상·경계값을 넣은 숨은 테스트(큰 입력 포함), 기준 풀이, JavaScript 모범 답안, 단계별 해설 5단계, 모범 답안 해설(접근·핵심 아이디어·복잡도·흔한 실수), 시간·메모리 제한을 갖췄습니다. 큰 입력은 식으로 만들고(`problem-sets/big-inputs.ts`), 답은 합계·개수처럼 짧게 두어 워커 출력 500자 제한에 걸리지 않습니다.
- 기대값은 기준 풀이·모범 답안·완전 탐색(작은 입력) 세 구현이 같은 답을 내는 것으로 확인했고, `level-*.test.ts`가 기준 풀이·모범 답안·해설 코드가 모든 테스트를 시간 제한 안에 통과하는지, 시작 코드는 통과하지 못하는지 다시 확인합니다.

### 바뀜

- 문제 수에 걸린 검사(게이트웨이 테스트, 난이도 거르기·오프라인 E2E, 피드 최신 50건)를 50개·레벨당 10개로 맞췄습니다. DB 구조는 그대로라 마이그레이션은 없고, 메모리 PGlite 데모·오프라인 대체는 같은 시드로 50문제를 씁니다.

### 수정

- 1.5.0 병합 뒤 main CI 실패 두 가지를 고쳤습니다.
  - Storybook 픽스처 검사: Shiki JS 정규식 엔진이 Node 패치 버전에 따라 토큰을 나누는 위치가 달라, 코드 블록 안은 글자만 비교합니다.
  - axe 검사가 해설을 펼치는 떠오르기 애니메이션 도중에 돌아 글자 대비를 낮게 계산하던 문제: 끝이 있는 애니메이션이 끝난 뒤 검사합니다(E2E 도우미).

## [1.5.0] - 2026-11-27

### 추가

- 문제 설명·단계별 해설·모범 답안 해설을 마크다운으로 쓰고 서버에서 그립니다. 새 패키지 `@unravel/markdown`의 unified 파이프라인: remark-parse → remark-gfm → remark-cjk-friendly → remark-math → remark-rehype → rehype-katex → rehype-pretty-code(Shiki) → 언어 이름표 → rehype-slug + rehype-autolink-headings → rehype-sanitize → rehype-react.
  - 수식(`$O(n \log n)$`, `$$…$$`)은 KaTeX가 HTML과 MathML을 함께 내보내 화면 읽기 프로그램이 읽습니다.
  - 표(GFM), 코드 블록 언어 강조(Shiki, 다크·라이트 두 테마 색을 CSS `light-dark()`로 고름)와 언어 이름표, 키보드로 스크롤할 수 있는 이름 있는 코드 영역(`JavaScript 코드`).
  - 제목 앵커 링크(접근 가능한 이름 ‘제목’ 제목으로 바로 가는 링크), 문서마다 다른 id 접두사(`md-statement-…`, `md-step-1-…`).
  - 파이프라인은 서버(Next 서버 컴포넌트·서버 액션)에서만 돌고(`server-only`), 화면에는 React 요소로 넘깁니다. 사용자 번들에 unified·Shiki·KaTeX 런타임이 들어가지 않습니다. KaTeX CSS·글꼴은 빌드 결과에 함께 묶여 오프라인에서도 보입니다.
- 백오피스 문제 편집기: 문제 설명·단계 본문·접근 방법·핵심 아이디어를 마크다운으로 입력하고, 입력이 멈추면 유저 웹과 같은 파이프라인으로 그린 미리보기를 옆에 보여 줍니다(운영자만 부를 수 있는 서버 액션).
- `MarkdownView`(`@unravel/ui`)와 Storybook 스토리(수식·표·코드·앵커). 스토리는 파이프라인 결과를 저장한 `markdown.generated.json`을 그립니다.
- 시드 문제 '긴 실만 모으기'에 마크다운 표(한눈에 보기)와 수식 복잡도를 더했습니다.
- 테스트: 파이프라인(표·수식 MathML·코드 이름표·제목 앵커·옛 형식 같은 결과)과 XSS(script·이벤트 속성·iframe·style·svg, javascript:·data:·vbscript: 링크, 이미지, KaTeX `\href`·`\htmlClass`, 코드 언어 이름·제목 글자 주입), RichDoc → 마크다운 변환·이스케이프(domain), 시드 본문 형식(core), `MarkdownView`(ui), 문제 화면 렌더링·백오피스 미리보기 XSS(E2E).

### 바뀜

- 본문 형식: `statement`·단계 `body`·해설 `approach`·`keyIdea`가 `{ type: "markdown", source }`와 예전 Tiptap JSON(`{ type: "doc" }`)을 함께 받습니다(`contentDocSchema`). 예전 형식은 그릴 때 `richDocToMarkdown`으로 바꿔 같은 파이프라인을 지나므로, 이미 저장된 행은 DB 마이그레이션 없이 그대로 보이고 백오피스에서 다시 저장하면 마크다운이 됩니다. 컬럼은 그대로 `jsonb`입니다.
- 시드 30문제와 해설을 마크다운으로 바꿨습니다(시드 도우미 `doc()`이 변환, 글자 속 기호는 이스케이프). 바꾸기 전후 30문제의 문제·단계·해설 글자가 같고(일부러 더한 표·수식 2곳 빼고), 스크린샷으로 같은 모양에 코드 강조·언어 이름표가 더해진 것을 확인했습니다.
- `StepReveal`·`EditorialReveal`은 서버에서 그린 본문(`StepView`·`EditorialView`)을 받습니다. 모범 답안 코드도 Shiki로 강조합니다. `createStepRevealer`는 제목만 있는 단계 배열을 받도록 넓혔습니다.
- 백오피스에서 Tiptap을 쓰지 않게 되어 문제 편집 화면의 JS가 308KB → 185KB(전송 크기)로 줄었습니다. Tiptap은 유저 웹 학습 노트에만 씁니다.

### 제거

- `RichTextView`(`@unravel/ui`)와 스토리. 본문은 `MarkdownView`가 보여 줍니다.

## [1.4.0] - 2026-11-27

### 바뀜

- 백오피스 디자인을 CSS Design Awards 'Flyshare'(2026-11-13 Special Kudos)와 같은 레이아웃·타이포·색·모션으로 바꿨습니다(사용 허락). 로그인·대시보드·문제 목록·문제 편집·사용자·제출 기록 모든 화면이 밝은 흰 바탕·연회색 24px 카드·Geist/Geist Mono 글꼴을 씁니다. 백오피스 기능과 유저 웹 디자인은 그대로입니다.
  - 위쪽 가운데 노치 메뉴(지금 화면 아래 붉은 점), 아래쪽 떠 있는 알약 독(유저 웹·운영자·로그아웃), 붉은 타일 로고 바닥글
  - 로그인·대시보드의 하늘 장면: CSS 하늘·햇빛·흐르는 구름, SVG 유리 로고와 새 떼(직접 그림), 낱말마다 떠오르는 두 줄 문장
  - 대시보드의 큰 문장(스크롤하면 낱말이 검게 차오름), 운영 현황 카드, 막대그래프, 최근 제출 카드
  - 문제 관리는 표 대신 카드 격자(난이도만큼 엉킨 실을 그린 생성 표지), 사용자 표·제출 기록은 카드 안에
  - 붉은 글자는 대비를 위해 레퍼런스(`#e11c16`)보다 한 단계 진한 `#d70015`를 씁니다(`docs/design.md`).
- `@unravel/ui` 디자인 토큰을 CSS 사용자 속성(`--u-*`)으로 바꿨습니다. 유저 웹 기본값(`_theme-defaults.scss`)은 예전 값과 같아 화면이 그대로이고(운영과 계산된 스타일 비교로 확인), 백오피스는 `flyshare-theme.scss`가 덮어씁니다.

### 추가

- 무료 글꼴 Geist·Geist Mono(SIL OFL 1.1, npm `geist` 1.9.2)를 백오피스에 두어 오프라인에서도 같은 화면입니다. README 서드파티 고지와 스크린샷(로그인·대시보드·문제 관리·편집·제출·좁은 화면)을 갱신했습니다.

## [1.3.0] - 2026-11-27

### 추가

- 난이도를 3단계에서 5단계(입문·초급·중급·상급·최상급)로 늘렸습니다. 마이그레이션 `0001_levels_limits_editorial`이 예전 중급(2)을 3, 심화(3)를 상급(4)으로 옮깁니다.
- 시드 문제를 12개에서 30개(난이도마다 6개)로 늘렸습니다. 새 문제 18개는 직접 쓴 원문입니다: 거울 무늬 실·실 길이의 폭·단추 짝짓기(입문), 가장 많이 쓴 색실·바늘땀 되돌리기·보빈 줄 세우기·두 가닥으로 길이 맞추기·처음으로 충분히 긴 실패·가장 적은 타래(초급), 실패 계보의 깊이(중급), 점점 길어지는 실·베틀 잇기(상급), 무늬 고쳐 짜기·공방 한 바퀴·장력 일지·무늬 찾기·가장 큰 현수막·이웃끼리 잇기(최상급). 해시·스택·큐·투 포인터·이분 탐색·그리디·트리·DP·유니온 파인드·비트마스크·펜윅 트리·KMP·단조 스택·구간 DP를 고르게 섞었습니다.
- 문제마다 시간 제한(사례마다, `timeLimitMs`)과 메모리 제한(안내용, `memoryLimitMb`). 풀이·제출·다시 채점·백오피스 검증이 문제의 시간 제한으로 채점하고, 문제 화면에 두 제한을 보여 줍니다. 브라우저 워커는 메모리를 잴 수 없어 메모리 제한은 안내만 합니다(`docs/judge.md`).
- 모범 답안 해설: 접근 방법·핵심 아이디어·시간/공간 복잡도(설명 포함)·흔한 실수와 언어별 모범 답안(지금은 JavaScript). 모든 공개 문제에 실었습니다.
  - 유저 웹 문제 화면의 단계별 해설 바로 아래에 이어 둡니다. 스포일러 경고를 먼저 보여 주고, 정답을 맞혔으면 바로, 아니면 '해설 보기'를 한 번 더 확인한 뒤에만 펼칩니다. 펼친 사실은 이 브라우저가 기억합니다. 코딩 테스트 응시 화면에는 내려 주지 않습니다.
  - `EditorialReveal`(`@unravel/ui`, Storybook 스토리 포함), 백오피스 문제 편집기의 '모범 답안 해설' 패널(접근 방법·핵심 아이디어 Tiptap, 복잡도, 흔한 실수, 모범 답안 코드, 모범 답안으로 테스트 검증)과 시간·메모리 제한 입력.
- 테스트: 난이도별 시드 검사(`problem-sets/level-*.test.ts`: 기준 풀이·모범 답안·해설 코드가 모든 테스트를 시간 제한 안에 통과, 시작 코드는 오답, 입력 규칙, 예시 2개·숨은 테스트 5개 이상), 마이그레이션의 난이도 옮기기, 문제 상세의 제한·해설과 응시 중 해설 숨김(core), `EditorialReveal`의 확인·초점 이동(ui), 해설 공개 흐름·난이도 5단계 거르기·응시 중 숨김(E2E).

### 바뀜

- `getJudgeCases`(`GET /problems/{slug}/cases`)가 사례 배열 대신 `{ cases, timeLimitMs }`를 돌려줍니다.
- 시드 문제를 난이도별 파일(`packages/core/src/seed/problem-sets/`)로 나누고, 문제마다 고정 공개 시각(`publishedAt`)을 적어 피드·사이트맵 날짜를 정합니다(기존 12문제의 날짜는 그대로).
- `CodeEditor`(`@unravel/ui`)에 오류 문구(`error`, `aria-invalid`·설명 연결)를 더했습니다.

## [1.2.2] - 2026-11-27

### 바뀜

- 채점 결과 같은 판별 유니온 분기를 `ts-pattern` 5.9의 `match(...).with(...).exhaustive()`로 바꿨습니다. 판정·사례 상태·노드 종류가 늘었는데 분기를 빠뜨리면 타입 검사(`yarn typecheck`)에서 걸립니다. 화면 문구와 동작은 그대로입니다.
  - `@unravel/domain`: 판정 문구 `verdictLabel`을 표(`Record`)에서 함수로 바꾸고, 사례 판정 문구 `caseStatusLabel`을 더했습니다.
  - `@unravel/ui`: `VerdictBadge`의 판정별 색(`verdictTone`), 테스트 결과 표의 사례 판정 색·문구, Tiptap 문서를 그리는 `RichTextView`의 노드 분기.
  - `@unravel/judge`: 채점 워커 응답(성공·실패)을 사례 결과로 바꾸는 처리.
  - 유저 웹: 풀이 화면의 진행 단계(대기·채점 중·끝남)별 안내 문구.
- 단순한 `if` 하나로 끝나는 곳(정답 여부로 색 고르기, 응답 `ok` 확인 등)은 그대로 두었습니다.

### 추가

- 테스트: 판정·사례 판정 문구가 예전과 같은지(domain), `VerdictBadge` 문구(ui).

## [1.2.1] - 2026-11-27

### 바뀜

- HTTP 호출을 Fetch API 직접 호출에서 openapi-fetch 0.17.0으로 바꿨습니다. 동작(시간 초과 3초·오프라인 대체·오류 처리·zod 검증·`cache: "no-store"`·CSP)은 그대로입니다.
  - NestJS API에서 OpenAPI 명세(`apps/api/openapi.json`)를 `@nestjs/swagger`로 만들고(`yarn workspace @unravel/api openapi`), `openapi-typescript`로 경로 타입 `ApiPaths`(`@unravel/domain`)를 만듭니다. 데코레이터 메타데이터를 쓰지 않으므로 경로·쿼리·본문 매개변수는 `@ApiParam`·`@ApiQuery`·`@ApiBody`로 적었습니다.
  - `createHttpGateway`(`@unravel/core`)가 `createClient<ApiPaths>()`로 NestJS 경로를 부릅니다. 없는 경로나 빠진 경로 매개변수는 타입 오류가 납니다.
  - 유저 웹의 내 제출 기록(TanStack Query)이 `apiClient`(`shared/api`)로 같은 출처 Next 라우트 핸들러 `GET /api/submissions`를 부릅니다. 이 핸들러는 NestJS `GET /submissions`와 같은 모양이라 명세 중 이 경로만 골라 씁니다.

### 추가

- 테스트: 커밋한 명세와 컨트롤러가 같은지·담긴 매개변수(API), 게이트웨이가 만드는 주소·헤더·본문·오류 변환(core), 내 제출 기록의 표·빈 상태·401·형식 오류(웹, Testing Library). 웹 Jest 환경에 Node의 Fetch API를 넣었습니다(`jest.environment.mjs`).

## [1.2.0] - 2026-11-23

### 추가

- RSS 2.0 피드 `/feed.xml`: 공개된 문제(제목·한 줄 소개·난이도·태그)와 CHANGELOG의 릴리스 소식을 최신순 50건까지 냅니다. 해설·참고 풀이·숨은 테스트는 싣지 않고, `lastBuildDate`와 항목 날짜는 요청마다 바뀌지 않는 값입니다. 모든 페이지 `<head>`에 피드 자동 발견 링크(`alternates.types`)를 넣었습니다.
- `sitemap.xml`(첫 화면·문제 목록·공개 문제 상세, `lastmod`는 문제 수정 시각)과 `robots.txt`(API·채점 워커·Storybook 미리보기·로그인·응시·기업 화면 제외, 사이트맵 주소 안내). 백오피스는 `robots.txt`로 모두 막고 페이지 메타의 `noindex`도 확인합니다.
- 구조화 데이터(JSON-LD): 첫 화면 `WebSite`, 문제 상세 `LearningResource`와 `BreadcrumbList`. Google이 Course 정보 리치 결과를 중단해 Course 마크업은 쓰지 않습니다. 직렬화에서 `<`와 줄 구분 문자를 이스케이프합니다.
- 문제·첫 화면·문제 목록의 정식 주소(canonical). 검색 조건이 붙은 문제 목록 주소도 `/problems` 하나로 모읍니다.
- 해설 단계 제너레이터 `stepReveal`·`createStepRevealer`(`@unravel/domain`): 단계를 한 단계씩 펼치는 흐름을 `yield`로 표현하고, 처음 펼친 수 보정·처음부터 다시·넘침 방지를 한곳에서 정합니다. `StepReveal`(`@unravel/ui`)은 이 상태를 그리기만 합니다.
- 릴리스 목록 생성기: `yarn workspace @unravel/web releases`가 `CHANGELOG.md`를 읽어 `releases.generated.ts`를 만듭니다(배포 번들에는 저장소 루트의 CHANGELOG.md가 없으므로). 테스트가 CHANGELOG와 생성 파일이 같은지 확인하므로 CHANGELOG를 고치면 다시 만들어 함께 커밋합니다.
- 테스트: 피드 XML(필수 요소·이스케이프·정렬·제어 문자), 사이트맵·robots, 구조화 데이터, CHANGELOG 읽기, 해설 제너레이터와 `StepReveal`(이어서 펼치기·단계 없음), 시드 문제 수정 시각, 피드·사이트맵·robots·JSON-LD·백오피스 `noindex`의 E2E(`seo.spec.ts`).

### 바뀜

- `ProblemSummary`에 `updatedAt`(ISO)을 더했습니다(백오피스 전체 문제의 `updatedAt`은 그대로). 공개 데모 시드의 문제 수정 시각은 시드한 시각이 아니라 고정 날짜(2026-11-01부터 하루씩)입니다. 서버리스 인스턴스마다 따로 시드해도 피드의 `pubDate`와 사이트맵의 `lastmod`가 같습니다.

## [1.1.1] - 2026-11-23

### 수정

- 공개 데모의 백오피스에서 **운영자로 둘러보기**를 눌러도 로그인 화면에 머물던 문제. 서버리스 인스턴스마다 메모리 DB를 따로 시드하는데 시드 행의 id가 무작위여서, 한 인스턴스가 낸 로그인 토큰을 다른 인스턴스가 알아보지 못했다(토큰 서명 키는 같아 검증은 통과하지만 사용자를 찾지 못함). 회사·사용자·문제·코딩 테스트·응시 id를 이름에서 만든 고정 값(`seedId`)으로 바꿔 어느 인스턴스에서나 같은 id를 갖게 함. 같은 이유로 유저 웹의 기업 담당자·학습자 세션과 `/company/<id>` 주소도 인스턴스가 바뀌어도 유지된다
- 운영 Storybook(`/storybook/index.html`)에서 사이드바만 뜨고 미리보기가 계속 로딩되던 문제. 모든 경로에 붙던 `frame-ancestors 'none'`·`X-Frame-Options: DENY`가 같은 출처 미리보기 iframe(`iframe.html`)까지 막았다. `/storybook/*`에만 `frame-ancestors 'self'`·`X-Frame-Options: SAMEORIGIN`을 주고, 다른 경로와 다른 출처의 삽입은 그대로 막음

### 추가

- 테스트: 따로 시드한 두 메모리 DB의 id가 같은지·한쪽 토큰을 다른 쪽이 알아보는지(`seed-ids.test.ts`), 한 서버의 로그인 세션이 따로 시드한 다른 서버에서 통하는지(웹·백오피스 E2E), Storybook 헤더와 미리보기 iframe 표시(E2E). E2E의 axe 검사는 쪽 제목이 들어온 뒤에 돌도록 바꿔, 부하가 큰 실행에서 `document-title`이 흔들리던 것을 막음

## [1.1.0] - 2026-11-22

### 바뀜

- 첫 화면을 Event Horizon 레퍼런스에 더 가깝게 다시 만듦. 원본 사이트의 보관본(HTML 구조·색)과 Awwwards 대표 화면으로 확인한 구성을 따름
  - 장면: 수평선에서 아래로 펼쳐지는 결 무늬 있는 구리빛 원반과 밝은 테두리 선, 가늘고 어두운 광자 고리, 분홍·주황·연보라 점별과 흐린 보케(기존의 거대한 빛줄기 띠 제거)
  - 제목: 작은 크기(약 2.9vw)·넓은 자간(0.55em)의 연한 분홍빛 Cinzel, 글로우 제거. 장 머리말(CHAPTER 00)과 첫 장 로고 제거
  - 계기판 5칸을 양끝·가운데로 고르게 배치하고 값은 연한 파랑, 이름은 어두운 붉은색으로 바꿈
  - 오른쪽 눈금: 호박색(`#f8c869`) 가는 눈금과 지금 장 이름(가로)
  - 장은 6개에서 9개로 늘림(THE PULL·THE WARP·THE FALL·THE TANGLE·TIME DILATION·SINGULARITY·WHAT REMAINS 등)
- 토큰에 `$amber`, `$title-pink`, `$hud-blue`, `$hud-label` 추가

### 추가

- 모서리 꺾쇠 장식 4개, 하단 진행 막대(`#ffb347 → #592187`, 장 눈금), 필름 입자 잡티, 스크롤 안내 문구
- Storybook `HorizonScene`: TimeDilation 이야기 추가

## [1.0.1] - 2026-11-22

### 바뀜

- 로고를 IEUM 무한대 아이콘에서 사용 허락을 받은 쉐브론 로고(thelastreviews)로 바꿈. 원본 SVG를 `packages/ui/src/brand/logo.svg`에 그대로 두고, 두 앱 머리글과 첫 화면에 적용(어두운 붉은 톤 바탕은 흰색, 밝은 바탕용 어두운 판도 둠, 대체 텍스트 "Unravel")
- 파비콘·앱 아이콘: 두 앱에 `favicon.ico`(16·32·48), `icon.png`(512), `apple-icon.png`(180). 어두운 붉은 톤 바탕 위 흰 로고(`yarn brand`로 다시 만듦)

### 추가

- OG·Twitter 이미지(1200×630, 로고 + UNRAVEL + 한 줄 소개, 강착 원반·광자 고리 톤)와 대체 텍스트, 두 앱의 `metadataBase`(운영 주소)와 Open Graph·Twitter 카드 메타데이터

### 제거

- IEUM 아이콘(`favicon.svg`, `icon.svg`)과 Fluent Emoji 라이선스 사본(더 쓰지 않음)

## [1.0.0] - 2026-11-22

첫 공개 버전입니다. 엉킨 실타래 같은 알고리즘 문제를 한 단계씩 풀어내는 학습·코딩 테스트 서비스를 유저 웹(학습자·기업)과 백오피스로 만들었습니다.

### 추가

- 모노레포: Yarn 4.19 workspaces + Turborepo, 앱 3개(유저 웹·백오피스 Next.js 16.4, NestJS 12 API)와 패키지 5개(core·domain·judge·ui·config)
- 문제 12개와 작성 중 1개: 모두 직접 만든 원본, 문제마다 4~5단계 텍스트 해설·예시·숨은 테스트·참고 풀이(단위 테스트가 기대값을 참고 풀이·해설 코드로 다시 확인)
- 유저 웹(학습자): 문제 검색·난이도·태그 필터, 코드 편집기(Tab 들여쓰기·Esc로 빠져나가기·글자 크기 기억), 예시 실행·제출 채점, 단계별 해설 펼치기(펼친 단계 기억), 학습 노트(Tiptap), 내 제출 기록(TanStack Query), 내 학습 요약
- 유저 웹(기업): 코딩 테스트 만들기(문제 1\~5개, 10\~240분, 오류 요약), 초대 코드, 지원자별 점수·제출 코드, 브라우저에서 다시 채점, 마감·다시 열기
- 지원자 응시: 초대 코드, 남은 시간(10·5·1분 알림), 키보드로 움직이는 문제 탭, 문제별 최고 결과로 점수, 응시 마치기, 응시 중 해설 숨김
- 백오피스: 대시보드(14일 제출 그래프와 같은 내용의 표), 문제·해설 편집기(Tiptap·테스트 JSON·참고 풀이로 테스트 검증·단계 더하기/옮기기/지우기·공개 전환), 사용자·제출 기록(다시 채점)
- 안전한 채점: 사용자 코드는 브라우저 Web Worker에서만 실행, 워커 전용 CSP(`connect-src 'none'`)와 전역 차단, 사례별 2초 제한과 워커 교체, 서버는 결과 수 확인과 판정 재계산만 함
- NestJS API: 인증·문제·제출·노트·코딩 테스트·백오피스 REST, 웹과 같은 서비스·권한 규칙, supertest 테스트
- 첫 화면: Event Horizon의 구도·연출·붉은 색감을 따른 6장 스크롤 여정(캔버스 강착 원반·광자 고리·별빛, 하단 계기판, 오른쪽 장 이동, 움직임 줄이기 대응)
- 공개 데모 모드(`NEXT_PUBLIC_DEMO=1`): 학습자·기업 담당자·운영자로 둘러보기, 데모 안내와 데이터 초기화
- 오프라인 동작: `.env` 없이 메모리 PGlite 시드로 모든 화면 동작, API·PostgreSQL에 3초 안에 닿지 않으면 시드로 대신하고 안내, 저장소 안 글꼴(OFL)·아이콘
- 품질: TypeScript 7 타입 검사(도구는 6), Biome·Stylelint·Steiger(FSD), Jest(도메인·채점·서비스·API·컴포넌트), Playwright(흐름·axe WCAG 2.2 AA·좁은 화면·오프라인·Storybook 모든 스토리 axe), 보안 헤더(CSP·HSTS 등)
- 운영: GitHub Actions CI(검사·E2E 동시), CodeRabbit 한국어 리뷰 설정, Vercel 프로젝트 2개(main만 배포, 바뀐 앱만 배포)
- 요건 외로 더한 것: 다시 채점(채점이 브라우저에서 이뤄지는 한계를 보완), 참고 풀이로 테스트 검증, 작성 중 코드 자동 저장, 응시 시간 알림, 오류 요약 초점 이동, 스크롤 영역 키보드 접근(`ScrollRegion`), Storybook을 유저 웹 `/storybook/`에 함께 배포
