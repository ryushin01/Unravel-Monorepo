# Unravel — 엉킨 문제를 한 단계씩

[![CI](https://github.com/ryushin01/Unravel-Monorepo/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ryushin01/Unravel-Monorepo/actions/workflows/ci.yml) ![version](https://img.shields.io/badge/version-1.11.0-d8361f) ![node](https://img.shields.io/badge/node-%3E%3D24-333)

Unravel(언래블)은 엉킨 실타래 같은 알고리즘 문제를 한 가닥씩 풀어내는 학습·코딩 테스트 서비스입니다. 문제를 브라우저에서 바로 풀고, 막히는 곳에서 **단계별 텍스트 해설**을 한 장씩 펼칩니다. 기업은 같은 문제로 코딩 테스트를 열고 지원자의 코드를 다시 채점해 확인합니다. 모든 문제와 해설은 직접 만든 원본입니다.

**[데모 바로 보기](https://unravel-web-ryushin01.pages.dev/)** · **[백오피스](https://unravel-admin-ryushin01.pages.dev/login)** · [Storybook](https://unravel-web-ryushin01.pages.dev/storybook/index.html) · 로그인 화면에서 **학습자로 둘러보기**, **기업 담당자로 둘러보기**, **운영자로 둘러보기**를 누르면 됩니다.

> **프로젝트 상태:** 포트폴리오 프로젝트입니다. 공개 데모는 서버 없이 방문자 브라우저 안의 PGlite로 동작하는 브라우저 데모이고, 계정과 기록은 시드 데이터입니다. 문제와 해설은 모두 직접 만든 원본입니다.

## 목차

- [핵심 화면](#핵심-화면)
- [주요 기능](#주요-기능)
- [기술 스택](#기술-스택)
- [시작하기](#시작하기)
- [프로젝트 구조](#프로젝트-구조)
- [문서](#문서)
- [출처](#출처)

## 핵심 화면

![첫 화면: 검은 우주 위 붉은 강착 원반과 광자 고리, 가운데 UNRAVEL 제목](docs/screenshots/landing.png)

공개 데모(1.9.0, 정적 브라우저 데모)에서 2026-12-08에 찍었습니다.

| 문제 목록(Lv.5 최상급 20문제)                             | 문제 풀이와 채점(모범 답안으로 정답)                       |
| --------------------------------------------------------- | ---------------------------------------------------------- |
| ![문제 목록](docs/screenshots/problems.png)               | ![풀이·채점·해설](docs/screenshots/problem.png)            |
| **모범 답안 해설(확인 뒤 펼침)**                          | **내 학습(해결 수·난이도별 진행·최근 제출)**               |
| ![모범 답안 해설](docs/screenshots/problem-editorial.png) | ![내 학습](docs/screenshots/me.png)                        |
| **코딩 테스트 응시(남은 시간·문제 탭)**                   | **기업 코딩 테스트 결과**                                  |
| ![코딩 테스트 응시](docs/screenshots/attempt.png)         | ![기업 코딩 테스트](docs/screenshots/company.png)          |
| **광자 고리 장(첫 화면 스크롤)**                          | **인트로(`/intro`)**                                       |
| ![광자 고리 장](docs/screenshots/landing-photon-ring.png) | ![인트로](docs/screenshots/intro.png)                      |
| **백오피스 로그인(Flyshare 하늘 장면)**                   | **백오피스 대시보드**                                      |
| ![백오피스 로그인](docs/screenshots/admin-login.png)      | ![백오피스 대시보드](docs/screenshots/admin-dashboard.png) |
| **백오피스 문제 관리(생성 표지 카드)**                    | **백오피스 문제·해설 편집**                                |
| ![문제 관리](docs/screenshots/admin-problems.png)         | ![문제 편집](docs/screenshots/admin-problem.png)           |
| **백오피스 제출 기록**                                    | **백오피스 좁은 화면**                                     |
| ![제출 기록](docs/screenshots/admin-submissions.png)      | ![백오피스 좁은 화면](docs/screenshots/admin-mobile.png)   |

### 공개 데모

| 화면 축               | 주소                                                         | 들어가는 방법                                              |
| --------------------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| 유저 웹 · 학습자      | https://unravel-web-ryushin01.pages.dev/                     | 로그인 화면 또는 첫 화면 마지막 장의 **학습자로 둘러보기** |
| 유저 웹 · 기업 담당자 | https://unravel-web-ryushin01.pages.dev/login                | **기업 담당자로 둘러보기**                                 |
| 백오피스 · 운영자     | https://unravel-admin-ryushin01.pages.dev/login              | **운영자로 둘러보기**                                      |
| Storybook             | https://unravel-web-ryushin01.pages.dev/storybook/index.html | 바로 열림                                                  |
| RSS 피드              | https://unravel-web-ryushin01.pages.dev/feed.xml             | 구독 앱에 주소를 넣기(새 문제·릴리스 소식)                 |

- 공개 데모는 Cloudflare Pages의 **브라우저 데모**입니다(1.8.0부터). 서버 없이 같은 서비스(`@unravel/core`)를 방문자 브라우저 안의 PGlite(IndexedDB)로 돌리므로, 바꾼 내용은 그 브라우저에만 남고 화면 위 **데모 데이터 초기화**를 누르면 처음 상태로 돌아갑니다. 처음 열 때 데이터베이스 파일(약 15MB)을 한 번 받습니다. 유저 웹과 백오피스는 데이터를 따로 둡니다(같은 시드에서 시작). 서버 모드(Next.js 서버·NestJS API·PostgreSQL)는 로컬과 [DEPLOYMENT.md](DEPLOYMENT.md)의 방법으로 그대로 돌릴 수 있습니다.
- 지원자로 응시해 보려면 학습자로 둘러보기 → **코딩 테스트 응시** → 초대 코드 `BYEOL1`.

## 주요 기능

- 문제 100개(난이도 5단계 입문·초급·중급·상급·최상급 각 20개, 배열·문자열·해시·스택/큐·투 포인터·슬라이딩 윈도·이분 탐색·누적 합·BFS 격자·다익스트라·유니온 파인드·위상 정렬·최소 신장 트리·트라이·단조 스택/덱·세그먼트 트리(느린 갱신)·펜윅 트리·백트래킹·비트마스크 DP·구간 DP·자릿수 DP·KMP·기하(볼록 껍질·넓이 합집합)·강한 연결 요소·단절선·이분 매칭·행렬 거듭제곱·최소 공통 조상)를 검색·난이도·태그로 찾고, JavaScript로 풀어 **예시 실행**·**제출하고 채점**. 문제마다 시간 제한(사례마다)·메모리 제한(안내)을 보여 줍니다
- 문제 목록: 검색어·난이도·태그 거르기, 정렬(난이도순·정답률 높은 순·최근 공개순·제출 많은 순), 학습자는 "내 풀이"(아직 못 푼·해결한·도전 중인 문제)로 거르기, 한 쪽에 20문제씩 쪽 나누기
- 채점은 브라우저 안의 격리된 Web Worker에서만: 사례마다 2초 제한, 무한 반복은 워커를 끝내고 다음 사례는 새 워커, 워커에서는 네트워크·저장소 불가
- 단계별 해설을 한 단계씩 펼치기(펼친 단계는 이 브라우저가 기억), 문제별 학습 노트(Tiptap), 내 제출 기록(TanStack Query), 내 학습 요약
- **모범 답안 해설**: 접근 방법·핵심 아이디어·시간/공간 복잡도·흔한 실수와 언어별 모범 답안. 스포일러 경고를 먼저 보여 주고, 정답을 맞혔거나 '해설 보기'를 한 번 더 확인한 뒤에만 펼칩니다(코딩 테스트 응시 중에는 내려 주지 않음)
- 기업: 코딩 테스트 만들기(문제 1~5개를 제목·태그로 찾고 난이도별로 골라 출제 순서를 정함, 10~240분), 초대 코드, 지원자별 점수와 제출 코드, **브라우저에서 다시 채점**으로 기록 확인, 마감·다시 열기
- 지원자: 초대 코드로 응시, 남은 시간(10·5·1분 알림), 문제 탭, 문제별 최고 결과로 점수, 응시 마치기(응시 중에는 해설 숨김)
- 문제 설명·단계별 해설·모범 답안 해설은 마크다운을 서버에서 그립니다: 수식(KaTeX, MathML 함께), 표, 언어 이름표 달린 코드 강조(Shiki), 제목 앵커 링크. 서버 모드의 사용자 번들에는 파이프라인이 실리지 않습니다(공개 브라우저 데모는 같은 파이프라인을 브라우저에서 돌립니다).
- 백오피스: 대시보드(14일 제출 그래프와 표), 문제·해설 편집(마크다운 입력과 서버 미리보기, 테스트 JSON, 시간·메모리 제한, 모범 답안 해설, 참고 풀이·모범 답안으로 테스트 검증, 공개 전환), 사용자, 제출 기록과 다시 채점
- 소식·검색: RSS 2.0 피드(`/feed.xml`: 공개된 문제와 릴리스 소식, 해설·풀이는 싣지 않음), `sitemap.xml`·`robots.txt`, 문제 상세의 구조화 데이터(JSON-LD)와 정식 주소(canonical). 백오피스는 검색에서 제외합니다.
- 오프라인: 네트워크 없이도 모든 화면이 뜨고 채점됩니다(아래 '오프라인 동작')

### 안 되는 것(데모의 한계)

- 데모 데이터는 방문자 브라우저마다 따로입니다. 다른 브라우저·기기에서는 바꾼 내용이 보이지 않고, 브라우저 저장소를 지우면 시드로 돌아갑니다.
- 공개 데모에는 서버(Next.js 서버 렌더링·서버 액션·NestJS API)를 올리지 않았습니다. 같은 서비스(`@unravel/core`)를 브라우저에서 바로 부릅니다. 서버 모드는 로컬에서 `yarn dev`(API는 `yarn dev:api` 후 `API_URL`)로 봅니다.
- 채점 언어는 JavaScript뿐입니다. 채점이 지원자 브라우저에서 이뤄지므로 기록된 결과는 검토자가 다시 채점해 확인하는 방식입니다(`docs/judge.md`).
- 회원 가입·비밀번호 찾기는 없습니다(시드 계정과 둘러보기만).

## 기술 스택

| 영역        | 사용                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 모노레포    | Yarn 4.19 workspaces, Turborepo 2.11                                                                                                                                                                                                                                                       |
| 웹·백오피스 | Next.js 16.4(App Router, Turbopack, Cache Components `use cache`, Server Actions), React 19.3 + React Compiler 1.0, Sass, TanStack Query 5, Tiptap 3(학습 노트), js-cookie                                                                                                                 |
| 본문 렌더링 | unified 11 · remark(parse·gfm·math·cjk-friendly) · rehype(katex·pretty-code·slug·autolink-headings·sanitize·react), KaTeX 0.19(HTML+MathML), Shiki 4(JavaScript 정규식 엔진) — 서버에서만 실행                                                                                             |
| API         | NestJS 12.6(esbuild 번들), OpenAPI 명세(@nestjs/swagger → openapi-typescript → openapi-fetch 0.17), JWT(jsonwebtoken), zod 4                                                                                                                                                               |
| 데이터      | Drizzle ORM 0.45, PostgreSQL(postgres.js) / PGlite 0.5(개발·테스트·데모·오프라인 대체)                                                                                                                                                                                                     |
| 채점        | Web Worker + 워커 전용 CSP(`connect-src 'none'`), 사례별 시간 제한                                                                                                                                                                                                                         |
| 품질        | TypeScript 7(타입 검사)·6(도구), ts-pattern 5.9(판별 유니온 exhaustive 분기), Biome 2.6, Stylelint 18, Husky + lint-staged(커밋 전 검사), Steiger(FSD), Jest 30(V8 커버리지 기준), Testing Library, Playwright 1.65 + axe·시각 회귀, Storybook 10.6, size-limit, Lighthouse CI, autocannon |
| 운영        | GitHub Actions CI(`yarn check`와 같은 검사, Turborepo·Next·Playwright 캐시), CodeRabbit(한국어 리뷰 설정), Cloudflare Pages(`main` 병합 때 Deploy 워크플로가 정적 브라우저 데모를 올림)                                                                                                    |

## 시작하기

```bash
# Node.js 24 이상. Yarn은 저장소에 든 4.19(.yarn/releases)가 쓰입니다.
yarn install
yarn dev            # 유저 웹 http://localhost:3000 · 백오피스 http://localhost:3001 (.env 없이 메모리 시드)
yarn dev:api        # (선택) NestJS API http://localhost:4000 → 웹을 API_URL=http://localhost:4000 으로 띄우면 API를 거칩니다
```

- 시드 계정(개발용 비밀번호 `unravel1234`): 학습자 `learner@unravel.dev`, 기업 `hiring@byeolbit.example`, 운영자 `ops@unravel.dev`
- PostgreSQL을 쓰려면 `DATABASE_URL`을 두고 `yarn db:migrate`. 운영에서는 `JWT_SECRET`(32자 이상)이 필요합니다. 이름은 `.env.example`에 있습니다.
- 번들 분석: `yarn analyze:web`·`yarn analyze:admin`(webpack 빌드, 결과 `apps/<앱>/.next/analyze/`)
- 검사: `yarn lint && yarn typecheck && yarn test && NEXT_PUBLIC_DEMO=1 yarn build && yarn test:e2e`(처음 한 번 `yarn workspace @unravel/web playwright install chromium`)

### 오프라인 동작

- `.env` 없이 clone → install → dev/build만으로 학습자·기업·백오피스 화면이 모두 시드 데이터로 뜨고, 문제 풀이·채점·해설이 동작합니다(채점은 브라우저 안에서 하므로 네트워크가 필요 없습니다).
- `API_URL`(NestJS)이 3초 안에 답하지 않거나 `DATABASE_URL`(PostgreSQL)에 3초 안에 닿지 않으면 메모리 PGlite 시드로 대신하고, 화면에 "오프라인 데이터로 표시 중" 안내(`role="status"`)를 띄웁니다. API는 1분 뒤 다시 시도하고, DB 대체는 서버가 다시 시작될 때까지 유지합니다.
- 글꼴(유저 웹 Bellefair·Cormorant Garamond·JetBrains Mono·로고 Cinzel, 인트로 League Gothic·Nanum Pen Script, 백오피스 Geist·Geist Mono)과 로고·파비콘·OG 이미지, 수식 글꼴·CSS(KaTeX)는 저장소·빌드 결과 안에 있고, 한글은 유저 웹 나눔휴먼, 인트로 Nanum Pen Script, 백오피스 카카오 큰글씨입니다. 코드 강조(Shiki)와 수식 변환은 서버에서 미리 끝나 브라우저가 외부에서 받을 것이 없습니다.
- Playwright `offline` 프로젝트가 두 환경에서 **모든 라우트와 주요 상태**를 돕니다. 두 환경 모두 브라우저의 localhost 밖 요청을 끊고, 화면마다 제목·내용·axe(WCAG 2.2 AA)를 확인합니다.
  - 로컬 실행(`.env` 없음, 3410·3411): 첫 화면·문제 목록·거르기·문제(표·수식·코드·예시 실행·단계별 해설·모범 답안 해설)·로그인·피드·사이트맵·robots·없는 쪽·Storybook, 학습자 제출·채점·기록·노트·내 학습·초대 코드, 기업 테스트 만들기·응시·채점·결과·다시 채점, 백오피스 대시보드·문제 관리·편집(서버 미리보기·참고 풀이 검증)·새 문제·사용자·제출·다시 채점·없는 쪽
  - 배포본에서 API·DB가 끊김(API에 닿지 않는 웹 3412, DB에 닿지 않는 백오피스 3413): 같은 화면을 돌며 모든 화면에 "오프라인 데이터로 표시 중" 안내가 뜨는지 확인합니다.

## 프로젝트 구조

```
apps/
├─ web/        유저 웹: 학습자·기업 담당자 (Next.js, FSD: _app · _pages · widgets · features · entities · shared)
├─ admin/      운영사 백오피스 (Next.js, FSD)
└─ api/        REST API (NestJS)
packages/
├─ domain/     zod 스키마·타입
├─ core/       DB 스키마·마이그레이션, 서비스, 시드, 게이트웨이
├─ judge/      채점 워커와 실행기
├─ markdown/   문제·해설 마크다운 파이프라인
├─ ui/         디자인 토큰·컴포넌트·Storybook
└─ config/     tsconfig·보안 헤더
docs/          문서와 스크린샷
```

## 문서

- [개발 가이드](docs/DEVELOPMENT.md) · [채점 보안](docs/judge.md) · [공개 데모](docs/demo.md) · [디자인 레퍼런스](docs/design.md) · [변경 기록](CHANGELOG.md) · [에이전트 안내](AGENTS.md)
- [아키텍처](docs/ARCHITECTURE.md) · [시퀀스 다이어그램](docs/sequence-diagrams.md) · [API](docs/API.md) · [외부 연동](docs/INTEGRATION.md) · [디자인 시스템](docs/DESIGN_SYSTEM.md) · [배포](DEPLOYMENT.md) · [운영 매뉴얼](docs/RUNBOOK.md) · 기술 결정 기록([001 모노레포·데이터 창구](docs/adr/001-yarn-turborepo-nextjs-fsd.md), [002 정적 브라우저 데모](docs/adr/002-static-browser-demo.md)) · [로드맵](ROADMAP.md) · [보안 정책](SECURITY.md)

## 출처

| 자료                                                    | 권리자                              | 라이선스                                                                                                                                                 | 출처                                                                                                                             |
| ------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Unravel 로고(아래로 향한 쉐브론, 로고·파비콘·OG 이미지) | thelastreviews 사이트 로고          | 사용 허락을 받아 사용([원본 SVG](packages/ui/src/brand/logo.svg), 다른 용도로 쓰지 않음)                                                                 | thelastreviews                                                                                                                   |
| Cinzel                                                  | The Cinzel Project Authors          | SIL OFL 1.1 ([사본](packages/ui/src/fonts/OFL-Cinzel.txt))                                                                                               | [NDISCOVER/Cinzel](https://github.com/NDISCOVER/Cinzel)                                                                          |
| Bellefair(유저 웹 제목)                                 | The Bellefair Project Authors       | SIL OFL 1.1 ([사본](packages/ui/src/fonts/OFL-Bellefair.txt))                                                                                            | [Fontsource](https://fontsource.org/fonts/bellefair)                                                                             |
| Cormorant Garamond                                      | The Cormorant Project Authors       | SIL OFL 1.1 ([사본](packages/ui/src/fonts/OFL-CormorantGaramond.txt))                                                                                    | [CatharsisFonts/Cormorant](https://github.com/CatharsisFonts/Cormorant)                                                          |
| JetBrains Mono                                          | The JetBrains Mono Project Authors  | SIL OFL 1.1 ([사본](packages/ui/src/fonts/OFL-JetBrainsMono.txt))                                                                                        | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono)                                                            |
| KaTeX CSS·글꼴(수식)                                    | Khan Academy and other contributors | MIT (npm `katex` 0.19에서 빌드 결과에 함께 묶여 같은 주소로 제공)                                                                                        | [KaTeX/KaTeX](https://github.com/KaTeX/KaTeX)                                                                                    |
| Geist · Geist Mono(백오피스)                            | Vercel, basement.studio             | SIL OFL 1.1 ([사본](apps/admin/src/_app/styles/fonts/OFL-Geist.txt))                                                                                     | [npm geist 1.9.2](https://www.npmjs.com/package/geist)                                                                           |
| 카카오 큰글씨(백오피스 한글)                            | 카카오                              | SIL OFL 1.1 ([사본](apps/admin/src/_app/styles/fonts/OFL-KakaoBigSans.txt))                                                                              | [눈누](https://noonnu.cc/font_page/1571)                                                                                         |
| 나눔휴먼(유저 웹 한글)                                  | 네이버                              | 네이버 나눔글꼴 라이선스(수정·재배포 가능, 유료 판매 금지, [안내](packages/ui/src/fonts/NOTICE-NanumHuman.txt))                                          | [눈누](https://noonnu.cc/font_page/1552)                                                                                         |
| Nanum Pen Script(인트로 한글)                           | Sung Il Kim                         | SIL OFL 1.1                                                                                                                                              | [Google Fonts](https://fonts.google.com/specimen/Nanum+Pen+Script) · [Fontsource](https://fontsource.org/fonts/nanum-pen-script) |
| 백오피스 디자인 레퍼런스(레이아웃·타이포·색·모션)       | Flyshare, Marc Fleischer(독일)      | 사용 허락을 받아 직접 구현, 코드·이미지·3D 모델·사진·문구는 쓰지 않음(하늘·유리 로고·새 떼·카드 표지는 CSS·SVG로 직접 그림)                              | [CSS Design Awards](https://www.cssdesignawards.com/sites/flyshare/50687/)                                                       |
| 디자인 레퍼런스(구도·연출·색감)                         | Event Horizon, Cleanly(프랑스)      | 사용 허락을 받아 직접 구현, 코드·이미지·영상·글꼴 파일·문구·로고는 쓰지 않음                                                                             | [CSS Design Awards](https://www.cssdesignawards.com/sites/event-horizon/49186/)                                                  |
| 인트로 화면(구도·연출)과 지구 지도·고리 이미지          | Moment Zero, Locomotive(캐나다)     | 사용 허락을 받아 직접 구현하고 원본 이미지 파일을 `apps/web/public/intro`에 넣어 씀(Wayback Machine 보관본에서 받음, 글꼴 Druk·Supply는 더 쓰지 않아 뺌) | [CSS Design Awards](https://www.cssdesignawards.com/wotm/moment-zero/33746/)                                                     |
| League Gothic(인트로 영문)                              | The League Gothic Project Authors   | SIL OFL 1.1 ([사본](apps/web/public/intro/OFL-LeagueGothic.txt))                                                                                         | [Fontsource](https://fontsource.org/fonts/league-gothic)                                                                         |

문제·해설·시드 데이터·화면 문구는 Unravel이 직접 만들었습니다. npm 의존성의 라이선스는 각 패키지를 따릅니다.
