# 디자인 시스템

토큰과 공용 컴포넌트는 `packages/ui`에 있습니다. 이 문서는 **지금 쓰는 규칙**(토큰·컴포넌트·접근성 기준)을, [design.md](design.md)는 **어디서 왔는지**(두 앱의 디자인 레퍼런스와 사용 허락, 옮긴 요소, 버전별 이력)를 적습니다. 역할이 달라 두 문서로 둡니다.

## 토큰

- `packages/ui/src/styles/_tokens.scss`가 SCSS 변수로 토큰 이름을 정하고 값은 CSS 사용자 속성(`--u-*`)입니다. 컴포넌트는 이 토큰만 씁니다(색을 직접 쓰지 않음).
- 기본값(유저 웹, Event Horizon을 따른 붉은 원반·검은 우주)은 `_theme-defaults.scss`, 백오피스는 `apps/admin/src/_app/styles/flyshare-theme.scss`가 같은 이름을 덮어씁니다.
- 글자 색은 배경 `ink` 위에서 대비 4.5:1 이상이며 대비값이 토큰 주석에 적혀 있습니다(예: `cream` 18.5:1, `muted` 10.2:1, `dim` 6.1:1, `ember` 7.1:1).
- 글꼴은 저장소 안 파일입니다(`packages/ui/src/fonts`, 백오피스는 Geist·Geist Mono와 한글 카카오 큰글씨). 유저 웹은 영문 제목 Bellefair(로고 글자만 `--u-font-logo`의 Cinzel)와 한글 나눔휴먼, 인트로는 영문 League Gothic과 한글 Nanum Pen Script.

## 공용 컴포넌트(`packages/ui/src/components`)

`Badge`, `Button`, `CaseResults`, `CodeEditor`, `EditorialReveal`, `Field`, `HorizonScene`, `Logo`, `MarkdownView`, `Notice`, `RichTextEditor`, `ScrollRegion`, `StepReveal` 등. 한 페이지에서만 쓰는 UI는 그 페이지 슬라이스(`ui`)에 둡니다. 모든 컴포넌트에 Storybook 스토리가 있습니다.

- 조건부 클래스는 `cx()`(`packages/ui/src/lib/cx.ts`)로 잇습니다. `cx(styles.button, small && styles.small, className)`.
- 폼 컴포넌트(`TextField`·`TextAreaField`·`SelectField`·`CodeEditor`·`RichTextEditor`)는 레이블·도움말·오류를 `aria-describedby`·`aria-invalid`로 스스로 잇습니다. 쓰는 쪽은 `label`·`hint`·`error`만 넘깁니다.

## 움직임

- 화면 전환: 문제 목록 ↔ 문제 화면의 제목만 React `<ViewTransition>`으로 잇습니다. 꾸밈 캔버스(`HorizonScene`, 인트로 `IntroScene`)는 `requestAnimationFrame`으로 그리고, `HorizonScene`은 탭이 가려지면 그리기를 멈춥니다.
- 움직임 줄이기(`prefers-reduced-motion: reduce`)를 켜면 전역 스타일(`global.scss`)이 애니메이션·전환 시간을 0에 가깝게 줄이고 `::view-transition-*`를 끄며, 캔버스는 한 장만 그립니다. Storybook E2E는 이 설정을 켠 채 axe를 돌립니다.

## Storybook

- `yarn storybook`(6006), `yarn build-storybook`. 공개 데모는 유저 웹에 함께 실려 `/storybook/index.html`로 열립니다.
- a11y 애드온은 `a11y.test: "error"`라 위반이 있으면 실패하고, Playwright `storybook` 프로젝트가 모든 스토리를 axe(움직임 줄이기 켠 상태)와 시각 회귀로 검사합니다. 마크다운 스토리는 `markdown.generated.json`(파이프라인 결과)을 그립니다.

## 접근성 기준(WCAG 2.2·KWCAG 2.2)

- 네이티브 요소를 먼저 쓰고 `:focus-visible` 외곽선, 조작 크기 44px, 레이블·오류 연결과 오류 요약으로의 초점 이동을 지킵니다.
- 바뀌는 안내는 `StatusMessage`(`role="status"`, 처음부터 DOM에 둠), 스크롤 영역은 `ScrollRegion`(키보드로 닿음), 움직임 줄이기를 존중하고 본문 바로가기·페이지별 제목을 둡니다.
- 로딩·빈 화면·오류·성공 네 상태를 화면마다 둡니다(데이터를 읽는 화면은 `DataNotice`).
