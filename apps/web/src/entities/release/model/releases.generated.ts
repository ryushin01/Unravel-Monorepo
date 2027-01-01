// 자동 생성 파일: yarn workspace @unravel/web releases가 CHANGELOG.md에서 만든다. 손으로 고치지 않는다.
import type { Release } from "../lib/parse-changelog";

export const releases: Release[] = [
  {
    version: "1.12.8",
    date: "2027-01-01",
    summary:
      "추가: 비밀값 검사(gitleaks 8.30.1, 체크섬 고정)를 CI와 커밋 훅에 넣음. / 변경: 의존성 갱신(Dependabot #91을 ryushin01 커밋으로 다시 만듦): PostCSS 8.5.35 백오피스 패키지에서 쓰지 않는 개발 의존성 3개(@playwright/test, @axe-core/playwright, @testing-library/user-event)와 설정이 없어 돌지 않던 test:e2e 스크립트를 뺌",
  },
  {
    version: "1.12.7",
    date: "2027-01-01",
    summary:
      "변경: 의존성 갱신(Dependabot #84~#87·#89를 ryushin01 커밋으로 다시 만듦): Storybook 11, NestJS 12.7.6, @nestjs/swagger 12.2.0, postgres 4.4.0, PGlite 0.6.4, Shi…",
  },
  {
    version: "1.12.6",
    date: "2027-01-01",
    summary:
      "보안: 하위 의존성을 고친 판으로 올림 — minimatch 11.0.31(보안 경고가 11.0.25에서 모두 고쳐짐), glob 15.0.20, ws 8.23.4·7.5.16, js-yaml 4.3.3, tar 8.2.3.",
  },
  {
    version: "1.12.5",
    date: "2026-12-25",
    summary:
      '수정: 문제 풀이 화면 "글자 크기" 선택 상자의 화살표가 오른쪽 테두리에 붙어 있던 것(간격 3px)을 고침.',
  },
  {
    version: "1.12.4",
    date: "2026-12-25",
    summary:
      "수정: 공개 데모에 이미 온 적 있는 브라우저가 새 판의 DB 스키마를 받지 못하던 문제: 데모 DB에 적용한 마이그레이션을 적어 두고, 다시 열 때 남은 것만 적용함(방문자가 바꾼 내용은 그대로). 처음 온 브라우저가 탭 두 개를 동시에 열면 두 탭이 데모 DB를 함께 만들던 것을 한 탭씩 차례로 하게 함(Web Locks).",
  },
  {
    version: "1.12.3",
    date: "2026-12-25",
    summary:
      '변경: CI: main 보호의 필수 검사(검사(린트·형식·FSD·타입·단위))를 정적 검사와 E2E 결과를 모아 판정하는 작업으로 바꿈. 배포: Deploy 워크플로를 main에서만 돌게 함. / 수정: "오프라인 데이터로 표시 중" 안내가 대체 중에 바꾼 내용이 서버에 저장되지 않으며 연결이 돌아와도 사라진다는 것을 말하게 함(전에는 "서버가 다시 시작되면"만 적어, API가 1분 뒤 다시 이어질 때 사라지는 경우가 빠져 있었음)',
  },
  {
    version: "1.12.2",
    date: "2026-12-23",
    summary:
      "수정: 보안 경고(high) parse5 7.x의 잘못된 하위 서로게이트 짝 처리로 인한 서비스 거부(GHSA-wp8c-jm64-5g84): Jest의 jsdom 26이 끌어오는 parse5 7.3.0을 resolutions로 8.1.1에 올림(테스트 환경에…",
  },
  {
    version: "1.12.1",
    date: "2026-12-23",
    summary:
      "변경: 의존성: Dependabot 마이너·패치 묶음 31건(#64)을 ryushin01 커밋으로 다시 만들어 넣음. 서식: Biome 2.6.11이 짧은 유니온 타입을 한 줄로 모으도록 바뀌어 packages/core/src/errors.ts·packages/domain/src/judge.ts 두 곳을 새 서식으로 맞춤",
  },
  {
    version: "1.12.0",
    date: "2026-12-14",
    summary:
      '추가: 학습 흐름: 내 학습 화면에 "다음에 풀 문제"(도전 중인 문제 먼저, 없으면 방금 푼 것과 같은 난이도·태그 먼저)와 태그별 진행(푼 수/전체)을 보여 주고, 문제 화면 아래에 학습자용 "다음으로 풀 문제" 링크를 둠. 단계별 해설을 펼치거나 처음부터 다시 볼 때 새 단계가 React <ViewTransition>으로 나타남(펼치기를 startTransition으로 감쌈). / 변경: 각 앱의 shared/api/demo.ts·shared/ui/demo-async.tsx는 @unravel/app을 다시 내보내기만 하고, RegradeButton은 사례를 받아 오는 함수만 앱이 넘김. E2E 포트(기본 3410~3413)를 E2EPORT로 바꿀 수 있게 apps/web/e2e/ports.ts 한곳으로 모음.',
  },
  {
    version: "1.11.0",
    date: "2026-12-08",
    summary:
      '추가: 문제 목록 정렬: 난이도순(기본)·정답률 높은 순·최근 공개순·제출 많은 순. 학습자는 "내 풀이"로 아직 못 푼 문제·해결한 문제·도전 중인 문제만 거를 수 있음(로그인하지 않으면 보이지 않음) / 변경: 시각 회귀 CI가 항상 VISUALUPDATE=missing으로 돌아, 있는 기준 이미지는 비교하고 지운 화면만 새로 만들어 아티팩트로 올림.',
  },
  {
    version: "1.10.0",
    date: "2026-12-08",
    summary:
      '추가: 코딩 테스트 만들기: 제목·태그로 문제 찾기, 난이도 거르기, 난이도별 묶음, "고른 문제" 목록에서 위로·아래로·빼기로 출제 순서 정하기. / 변경: 한 화면에서만 쓰던 만들기 폼·상태 전환을 각 화면 슬라이스(pages/company-new·pages/company-detail)로 옮기고 features/assessment-manage를 없앰. 컴포넌트마다 따로 두던 화면 읽기 전용 클래스(srOnly)를 전역 visuallyHidden 하나로 모으고, 믹스인을 덮어쓰던 속성(푸터·코드 블록 초점)을 정리해 CSS를 줄임',
  },
  {
    version: "1.9.2",
    date: "2026-12-08",
    summary:
      "추가: 배포 워크플로(deploy.yml)가 Cloudflare Pages에 올린 뒤 운영 주소에서 배포본 E2E(test:e2e:static)를 돌림.",
  },
  {
    version: "1.9.1",
    date: "2026-12-08",
    summary:
      "변경: 화면 전환: 문제 목록의 제목과 문제 화면의 제목(h1)에 React <ViewTransition>을 달아, 목록과 상세를 오갈 때 제목이 이어지며 움직임. 최신 React 문법: 응시 타이머(Countdown)와 풀이 화면(SolveWorkspace)의 Effect를 useEffectEvent로 바꿔 의존성 배열 예외(biome-ignore)를 없앰. / 수정: 인트로 화면의 '움직임 줄이기' 변화 리스너가 화면을 떠난 뒤에도 남던 문제 모범 답안 해설의 흔한 실수·복잡도 설명에서 백틱( )이 글자 그대로 보이던 문제. / 추가: packages/core 테스트: 노트 글자 수 한도, 공개되지 않은 문제로 코딩 테스트 만들기 거절, 초대 코드 모양, 응시 시간이 끝난 뒤의 제출 거절(서버 시각), 새 문제 만들기",
  },
  {
    version: "1.9.0",
    date: "2026-12-08",
    summary:
      "변경: 시드 문제를 모두 새로 만든 100개로 바꿈(난이도 입문·초급·중급·상급·최상급마다 20개). 다루는 주제: 반복문·조건문·문자열(입문), Map·Set·정렬·스택·투 포인터·슬라이딩 윈도(초급), BFS·이분 탐색·누적 합·기본 DP·탐욕법(중급), 다익스트라·유니온 파인드·위상 정렬·최소 신장 트리·트라이·단조 스택/덱·문자열 DP·백트래킹… / 추가: packages/core에 오류 모으기(fieldErrorsOf·validate)와 문제 거르기(갈래·검색어)·풀이 상태 테스트를 더함 / 제거: problem-sets/markdown.ts(Tiptap 모양 → 마크다운 변환 도우미)와 big-inputs.ts.",
  },
  {
    version: "1.8.6",
    date: "2026-12-07",
    summary:
      "변경: 폰트: 유저 웹 영문 제목 글꼴을 Cinzel에서 Bellefair(SIL OFL, 라틴 woff2 16KB, --u-font-display)로 바꿈.",
  },
  {
    version: "1.8.5",
    date: "2026-12-07",
    summary: '변경: 데모 학습자 이름을 "다인"에서 "에린"으로 바꿈(시드 데이터와 데모 문서).',
  },
  {
    version: "1.8.4",
    date: "2026-12-06",
    summary:
      "변경: 폰트: 인트로(/intro)의 영문 글꼴을 Druk·Supply에서 League Gothic(SIL OFL, 라틴 woff2 10KB)으로 바꾸고 쓰지 않게 된 Druk·Supply 파일을 지움.",
  },
  {
    version: "1.8.3",
    date: "2026-12-06",
    summary:
      "수정: 보안: node-gyp가 끌어오는 tar 7.5.24의 경고 20건(high 19·medium 1)을 tar 8.0.2로 고침(resolutions).",
  },
  {
    version: "1.8.2",
    date: "2026-12-06",
    summary:
      "변경: 배포 자동화: main에 병합되면 .github/workflows/deploy.yml이 yarn deploy:pages로 두 Pages 프로젝트에 올림. 배포 문서(AGENTS·DEPLOYMENT·RUNBOOK)를 자동 배포 기준으로 고침",
  },
  {
    version: "1.8.1",
    date: "2026-12-06",
    summary:
      "고침: 루트 yarn build-storybook이 @unravel/ui에 없는 스크립트(build-storybook)를 불러 실패하던 것을 실제 스크립트(build)로 고침 루트 스크립트가 yarn workspace @unravel/ui <이름>으로 부르는 스크립트가 ui 패키지에 실제로 있는지 검사하는 시험(packages/ui/src/package-scripts.test.ts) 추가.",
  },
  {
    version: "1.8.0",
    date: "2026-12-06",
    summary:
      "바뀜: 공개 데모를 Vercel에서 Cloudflare Pages로 옮기고, 서버 없이 도는 정적 브라우저 데모로 다시 짰습니다. 브라우저 데모는 같은 서비스(@unravel/core)를 방문자 브라우저 안의 PGlite(IndexedDB)로 부릅니다. / 추가: 정적 데모 배포본 E2E(yarn workspace @unravel/web test:e2e:static, playwright.static.config.ts): 보안 헤더·정적 파일, 학습자·기업 담당자·운영자 흐름, axe, 콘솔 오류 없음. DemoAsync·코어 데모 모듈(시드 id가 서버와 같은지, 데모 토큰·비밀번호, 빌드 중 DB 초기화) 단위 테스트. / 제거: 두 앱의 vercel.json(되살리는 법은 DEPLOYMENT.md, 마지막 Vercel 판은 v1.7.1).",
  },
  {
    version: "1.7.1",
    date: "2026-12-05",
    summary:
      '추가: 커밋 전 검사: Husky + lint-staged가 바뀐 파일에 Biome(biome check --write)와 Stylelint(SCSS)를 돌립니다(prepare 스크립트, .git이 없는 환경에서도 실패하지 않음). 번들 분석: @next/bundle-analyzer를 ANALYZE=true일 때만 켭니다(yarn analyze:web·yarn analyze:admin, webpack 빌드). / 수정: 인트로 머리글·바닥글 숨김 선택자(intro.module.scss)가 순수 전역 선택자라 webpack 빌드(번들 분석)에서 "pure" 검사에 막히던 문제를 지역 클래스(:global(body):has(.intro))를 넣어 고쳤습니다.',
  },
  {
    version: "1.7.0",
    date: "2026-12-05",
    summary:
      "추가: 유저 웹 인트로 화면(/intro): CSS Design Awards 'Moment Zero'(Locomotive)의 첫 화면을 따라 만들었습니다. / 바뀜: 번들 기준을 새 화면만큼 올렸습니다(.size-limit.json, 사용자 승인 2026-12-05): 유저 웹 클라이언트 JS 341 → 344 kB(인트로 장면 캔버스 코드 약 1.2 kB 증가), 유저 웹 CSS 12 → 13 kB(인트로 글꼴…",
  },
  {
    version: "1.6.4",
    date: "2026-12-05",
    summary:
      "수정: 보안: katex를 0.16.47에서 0.19.1로 올려 Dependabot 경고(낮음, GHSA-238p-pmpm-9mq7, 0.18.2에서 고침)를 고쳤습니다. 마크다운 정화 허용 목록(packages/markdown/src/schema.ts)을 KaTeX 0.18의 클래스 이름 변경에 맞췄습니다. / 남은 것: tar의 나머지 경고 19건(8.0.0에서 고침)은 그대로입니다.",
  },
  {
    version: "1.6.3",
    date: "2026-12-05",
    summary:
      "수정: 보안: 개발 도구 하위 의존성의 Dependabot 경고를 고쳤습니다. 테스트: 유저 웹의 분기 커버리지가 피드에 실린 변경 기록 글의 문자에 따라 달라져(새 버전 항목을 더하자 52.13 → 51.9%로 기준 미달) 피드 XML 문자 거르기의 모든 문자 범위(탭·줄바꿈·사설 영역·보충 평면·범위 밖 문자)를 직접 확인하… / 남은 것: tar의 나머지 경고(8.0.0에서 고침): tar는 Yarn이 네이티브 모듈 빌드용으로 붙이는 node-gyp(13.1.0, 최신)만 쓰고, node-gyp가 tar ^7을 요구합니다. katex(낮음, 0.18.2에서 고침): 0.17·0.18이 내부 클래스 이름을 바꾸는 호환성 변경이라 마크다운 정화 허용 목록(packages/markdown/src/schema.ts)과 수식 화면을 함께 손봐야 해 따로 올립니다.",
  },
  {
    version: "1.6.2",
    date: "2026-11-27",
    summary:
      "추가: 커버리지 기준(Jest 내장, V8): 로직 계층(채점·마크다운 파이프라인·도메인)과 core 게이트웨이 네 파일은 80% 미만이면 실패, 나머지 패키지는 지금 측정값을 기준선으로 걸었습니다. 테스트: HTTP 게이트웨이(openapi-fetch) 전 경로와 오류 변환, 환경 변수별 게이트웨이 선택과 API·DB 대체, 채점 실행기의 오류·응답 이상·워커 오류·취소. / 바뀜: CI: Yarn·Turborepo 로컬 캐시·.next/cache·Playwright 브라우저 캐시, 문서만 바뀐 PR은 무거운 단계 건너뛰기, 빌드 한 번을 번들 크기·E2E·Lighthouse가 다시 씀, 실패할 때만 리포트·차이 이미지·Light… / 수정: 문제 목록(유저 웹·피드·사이트맵·백오피스)이 숨은 테스트·해설 같은 큰 jsonb 열까지 읽어 느리던 것을, 목록에 필요한 열만 읽게 고쳤습니다.",
  },
  {
    version: "1.6.1",
    date: "2026-11-27",
    summary:
      "수정: API·DB가 끊겨 내장 시드로 대신할 때 \"오프라인 데이터로 표시 중\" 안내가 빠졌던 화면에 안내를 더했습니다: 유저 웹 코딩 테스트 응시(/tests)·새 코딩 테스트(/company/new)·없는 쪽, 백오피스 새 문제·없는 쪽. / 바뀜: 오프라인 E2E(offline.spec.ts)를 모든 화면으로 넓혔습니다. README '오프라인 동작'에 검사 범위를 적었습니다.",
  },
  {
    version: "1.6.0",
    date: "2026-11-27",
    summary:
      "추가: 시드 문제를 30개에서 50개(난이도마다 10개)로 늘렸습니다. 문제마다 예시 2개 이상·경계값을 넣은 숨은 테스트(큰 입력 포함), 기준 풀이, JavaScript 모범 답안, 단계별 해설 5단계, 모범 답안 해설(접근·핵심 아이디어·복잡도·흔한 실수), 시간·메모리 제한을 갖췄습니다. / 바뀜: 문제 수에 걸린 검사(게이트웨이 테스트, 난이도 거르기·오프라인 E2E, 피드 최신 50건)를 50개·레벨당 10개로 맞췄습니다. / 수정: 1.5.0 병합 뒤 main CI 실패 두 가지를 고쳤습니다.",
  },
  {
    version: "1.5.0",
    date: "2026-11-27",
    summary:
      '추가: 문제 설명·단계별 해설·모범 답안 해설을 마크다운으로 쓰고 서버에서 그립니다. 백오피스 문제 편집기: 문제 설명·단계 본문·접근 방법·핵심 아이디어를 마크다운으로 입력하고, 입력이 멈추면 유저 웹과 같은 파이프라인으로 그린 미리보기를 옆에 보여 줍니다(운영자만 부를 수 있는 서버 액션). / 바뀜: 본문 형식: statement·단계 body·해설 approach·keyIdea가 { type: "markdown", source }와 예전 Tiptap JSON({ type: "doc" })을 함께 받습니다(contentDocSchema). 시드 30문제와 해설을 마크다운으로 바꿨습니다(시드 도우미 doc()이 변환, 글자 속 기호는 이스케이프). / 제거: RichTextView(@unravel/ui)와 스토리.',
  },
  {
    version: "1.4.0",
    date: "2026-11-27",
    summary:
      "바뀜: 백오피스 디자인을 CSS Design Awards 'Flyshare'(2026-11-13 Special Kudos)와 같은 레이아웃·타이포·색·모션으로 바꿨습니다(사용 허락). @unravel/ui 디자인 토큰을 CSS 사용자 속성(--u-)으로 바꿨습니다. / 추가: 무료 글꼴 Geist·Geist Mono(SIL OFL 1.1, npm geist 1.9.2)를 백오피스에 두어 오프라인에서도 같은 화면입니다.",
  },
  {
    version: "1.3.0",
    date: "2026-11-27",
    summary:
      "추가: 난이도를 3단계에서 5단계(입문·초급·중급·상급·최상급)로 늘렸습니다. 시드 문제를 12개에서 30개(난이도마다 6개)로 늘렸습니다. / 바뀜: getJudgeCases(GET /problems/{slug}/cases)가 사례 배열 대신 { cases, timeLimitMs }를 돌려줍니다. 시드 문제를 난이도별 파일(packages/core/src/seed/problem-sets/)로 나누고, 문제마다 고정 공개 시각(publishedAt)을 적어 피드·사이트맵 날짜를 정합니다(기존 12문제의 날짜는 그대로).",
  },
  {
    version: "1.2.2",
    date: "2026-11-27",
    summary:
      "바뀜: 채점 결과 같은 판별 유니온 분기를 ts-pattern 5.9의 match(...).with(...).exhaustive()로 바꿨습니다. 단순한 if 하나로 끝나는 곳(정답 여부로 색 고르기, 응답 ok 확인 등)은 그대로 두었습니다. / 추가: 테스트: 판정·사례 판정 문구가 예전과 같은지(domain), VerdictBadge 문구(ui).",
  },
  {
    version: "1.2.1",
    date: "2026-11-27",
    summary:
      "바뀜: HTTP 호출을 Fetch API 직접 호출에서 openapi-fetch 0.17.0으로 바꿨습니다. / 추가: 테스트: 커밋한 명세와 컨트롤러가 같은지·담긴 매개변수(API), 게이트웨이가 만드는 주소·헤더·본문·오류 변환(core), 내 제출 기록의 표·빈 상태·401·형식 오류(웹, Testing Library).",
  },
  {
    version: "1.2.0",
    date: "2026-11-23",
    summary:
      "추가: RSS 2.0 피드 /feed.xml: 공개된 문제(제목·한 줄 소개·난이도·태그)와 CHANGELOG의 릴리스 소식을 최신순 50건까지 냅니다. sitemap.xml(첫 화면·문제 목록·공개 문제 상세, lastmod는 문제 수정 시각)과 robots.txt(API·채점 워커·Storybook 미리보기·로그인·응시·기업 화면 제외, 사이트맵 주소 안내). / 바뀜: ProblemSummary에 updatedAt(ISO)을 더했습니다(백오피스 전체 문제의 updatedAt은 그대로).",
  },
  {
    version: "1.1.1",
    date: "2026-11-23",
    summary:
      "수정: 공개 데모의 백오피스에서 운영자로 둘러보기를 눌러도 로그인 화면에 머물던 문제. 운영 Storybook(/storybook/index.html)에서 사이드바만 뜨고 미리보기가 계속 로딩되던 문제. / 추가: 테스트: 따로 시드한 두 메모리 DB의 id가 같은지·한쪽 토큰을 다른 쪽이 알아보는지(seed-ids.test.ts), 한 서버의 로그인 세션이 따로 시드한 다른 서버에서 통하는지(웹·백오피스 E2E), Storybook 헤더와 미리보기 iframe…",
  },
  {
    version: "1.1.0",
    date: "2026-11-22",
    summary:
      "바뀜: 첫 화면을 Event Horizon 레퍼런스에 더 가깝게 다시 만듦. 토큰에 $amber, $title-pink, $hud-blue, $hud-label 추가 / 추가: 모서리 꺾쇠 장식 4개, 하단 진행 막대(#ffb347 → #592187, 장 눈금), 필름 입자 잡티, 스크롤 안내 문구 Storybook HorizonScene: TimeDilation 이야기 추가",
  },
  {
    version: "1.0.1",
    date: "2026-11-22",
    summary:
      "바뀜: 로고를 IEUM 무한대 아이콘에서 사용 허락을 받은 쉐브론 로고(thelastreviews)로 바꿈. 파비콘·앱 아이콘: 두 앱에 favicon.ico(16·32·48), icon.png(512), apple-icon.png(180). / 추가: OG·Twitter 이미지(1200×630, 로고 + UNRAVEL + 한 줄 소개, 강착 원반·광자 고리 톤)와 대체 텍스트, 두 앱의 metadataBase(운영 주소)와 Open Graph·Twitter 카드 메타데이터 / 제거: IEUM 아이콘(favicon.svg, icon.svg)과 Fluent Emoji 라이선스 사본(더 쓰지 않음)",
  },
  {
    version: "1.0.0",
    date: "2026-11-22",
    summary:
      "추가: 모노레포: Yarn 4.19 workspaces + Turborepo, 앱 3개(유저 웹·백오피스 Next.js 16.4, NestJS 12 API)와 패키지 5개(core·domain·judge·ui·config) 문제 12개와 작성 중 1개: 모두 직접 만든 원본, 문제마다 4~5단계 텍스트 해설·예시·숨은 테스트·참고 풀이(단위 테스트가 기대값을 참고 풀이·해설 코드로 다시 확인)",
  },
];
