# 변경 기록

이 프로젝트의 모든 주요 변경을 적습니다. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/), 버전은 [Semantic Versioning](https://semver.org/lang/ko/)을 따릅니다.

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
- 유저 웹(기업): 코딩 테스트 만들기(문제 1~5개, 10~240분, 오류 요약), 초대 코드, 지원자별 점수·제출 코드, 브라우저에서 다시 채점, 마감·다시 열기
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
