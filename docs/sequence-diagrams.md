# 시퀀스 다이어그램

주요 흐름을 "누가 누구를 어떤 순서로 부르는지"로 그렸습니다. 설계 이유는 [ARCHITECTURE.md](ARCHITECTURE.md), 채점 격리는 [judge.md](judge.md), 정적 데모는 [../DEPLOYMENT.md](../DEPLOYMENT.md)에 있습니다. 코드를 고쳐 흐름이 달라지면 이 문서도 함께 고칩니다.

- 서버 모드: Next.js 서버가 있는 실행(`yarn dev`, `yarn build`). 화면은 서버 액션과 `api()`를 거칩니다.
- 정적 데모: 서버 없이 같은 서비스를 방문자 브라우저에서 부릅니다(6번).

## 1. 제출하고 채점(서버 모드)

사용자 코드는 브라우저의 Web Worker에서만 실행하고, 서버는 사례별 결과로 판정을 다시 계산합니다.

```mermaid
sequenceDiagram
    actor U as 학습자
    participant W as SolveWorkspace<br/>(features/solve)
    participant A as 서버 액션<br/>(solve/api/actions.ts)
    participant S as 서비스<br/>(@unravel/core)
    participant J as 채점 워커<br/>(/judge/worker.js)
    participant H as SubmissionHistory<br/>(TanStack Query)

    U->>W: "제출하고 채점"
    W->>A: fetchCasesAction(slug)
    A->>S: getJudgeCases(토큰, slug)
    Note over S: requireActor: 로그인한 사람만<br/>공개된 문제만
    S-->>A: { cases(예시 + 숨은 테스트), timeLimitMs }
    A-->>W: ActionResult
    loop 사례마다(runCases)
        W->>J: postMessage({ code, entry, args })
        alt 시간 제한 안에 답함
            J-->>W: { ok, actual, logs, durationMs }
            Note over W: actual과 기대값을<br/>stableStringify로 견줌
        else 답이 없음(무한 반복 등)
            W->>J: terminate()
            Note over W: 시간 초과로 기록하고<br/>다음 사례는 새 워커
        end
        W-->>U: 그 줄의 결과 표시(onCase)
    end
    W->>A: submitAction({ problemSlug, code, results, attemptId? })
    A->>S: createSubmission(토큰, 입력)
    Note over S: validate(zod) → 결과 수 = 테스트 수인지<br/>→ summarize로 판정을 다시 계산 → 저장
    S-->>A: Submission
    A-->>W: ActionResult
    W->>H: invalidateQueries(["submissions", slug])
    H->>A: GET /api/submissions?problem=slug
    W->>W: router.refresh()(정답률·풀이 상태 다시 읽기)
```

- "예시 실행"은 위에서 `fetchCasesAction`·`submitAction`이 빠진 흐름입니다(공개 예시만, 로그인 불필요, 기록 없음).
- 응시 중 제출(`attemptId` 있음)은 서비스가 본인 응시인지, 마쳤는지, 서버 시각으로 시간이 남았는지, 그 코딩 테스트의 문제인지를 더 확인합니다.

## 2. 로그인과 이후 요청(서버 모드)

```mermaid
sequenceDiagram
    actor U as 사용자
    participant F as LoginForm<br/>(useActionState)
    participant A as loginAction<br/>(서버 액션)
    participant S as auth 서비스
    participant C as 쿠키<br/>(httpOnly)
    participant P as 서버 컴포넌트

    U->>F: 이메일·비밀번호 제출
    F->>A: FormData
    A->>S: login({ email, password })
    Note over S: validate(zod) → scrypt로 비밀번호 확인<br/>계정이 없어도 같은 문구
    alt 실패
        S-->>A: AppError(UNAUTHORIZED·VALIDATION)
        A-->>F: { ok: false, message, fieldErrors }
        F-->>U: 오류 문구, 첫 오류 칸으로 초점
    else 성공
        S-->>A: { token(JWT HS256, 7일), user }
        A->>C: setSession(token)
        A-->>U: redirect(safeNext(next) ?? 역할별 첫 화면)
    end
    U->>P: 다음 화면 요청
    P->>C: sessionToken()(요청 시점에만 읽음)
    P->>S: me(token) = actorFromToken
    Note over S: 서명·만료 확인 → DB에서 사용자 다시 읽기
    S-->>P: SessionUser 또는 null
```

- `safeNext`는 `/`로 시작하고 `//`로 시작하지 않는 주소만 받습니다(다른 사이트로 보내는 주소 차단).
- 백오피스는 같은 흐름에 "운영자가 아니면 쿠키를 심지 않고 거절"이 더해지고, 화면마다 `requireAdmin()`으로 시작합니다.

## 3. 데이터 창구와 오프라인 대체

```mermaid
sequenceDiagram
    participant P as 화면(서버 컴포넌트·서버 액션)
    participant G as api() = gatewayFromEnv()
    participant R as createResilientGateway
    participant N as NestJS API<br/>(API_URL)
    participant L as 로컬 게이트웨이<br/>(메모리 PGlite + 시드)
    participant D as DataNotice

    P->>G: listProblems() 등
    G->>R: API_URL이 있을 때
    alt 최근 1분 안에 끊긴 적 없음
        R->>N: HTTP(openapi-fetch, 3초 제한)
        alt 정상 응답
            N-->>R: JSON → zod 검증
            R-->>P: 결과
        else 업무 오류(4xx, AppError 모양)
            N-->>R: { code, message, fieldErrors }
            R-->>P: 같은 AppError를 그대로 던짐
        else 네트워크 오류·시간 초과·5xx
            Note over R: downUntil = 지금 + 1분
            R->>L: 같은 요청
            L-->>R: 시드 데이터
            R-->>P: 결과
        end
    else 끊긴 지 1분이 안 됨
        R->>L: 바로 로컬로
        L-->>P: 결과
    end
    P->>D: 화면 아래 안내
    D->>G: isDataFallback()
    G-->>D: true면 "오프라인 데이터로 표시 중"(role="status")
```

- `API_URL`이 없고 `DATABASE_URL`만 있으면 `connectWithFallback`이 PostgreSQL에 3초 안에 닿는지 확인하고, 닿지 않으면 메모리 PGlite로 대신합니다. 둘 다 없으면 처음부터 메모리 PGlite입니다.

## 4. 코딩 테스트: 만들기 → 응시 → 다시 채점

```mermaid
sequenceDiagram
    actor B as 기업 담당자
    actor C as 지원자(학습자)
    participant W as 유저 웹
    participant S as assessments·submissions 서비스
    participant J as 채점 워커(각자의 브라우저)

    B->>W: 새 코딩 테스트(문제 1~5개, 10~240분)
    W->>S: createAssessment
    Note over S: 공개된 문제만 · 초대 코드 6자(겹치면 다시)<br/>테스트와 출제 문제를 한 트랜잭션으로 저장
    S-->>B: 초대 코드
    C->>W: /tests?code=초대 코드 → 시작
    W->>S: startAttempt(code)
    Note over S: 진행 중인 테스트만 · 이미 시작했으면 같은 응시<br/>(시간은 처음 시작한 때부터)
    S-->>C: 응시 id → /tests/:attemptId
    C->>W: 응시 화면
    W->>S: getAttemptView
    Note over S: 해설·모범 답안은 내려 주지 않음
    loop 문제마다 여러 번
        C->>J: 채점(1번 흐름, attemptId 포함)
        J-->>S: 사례별 결과 → 서버가 판정·시간·문제 포함 여부 확인
    end
    C->>W: 제출 마치기
    W->>S: finishAttempt
    B->>W: /company/:id
    W->>S: getAssessment(우리 회사 것만)
    S-->>B: 지원자별 점수(문제별 최고 통과 비율의 평균)와 제출 코드
    B->>W: "브라우저에서 다시 채점"
    W->>S: reviewCasesAction → getJudgeCases
    B->>J: 기록된 코드를 담당자 브라우저에서 실행
    J-->>B: 기록과 같은지 표시
```

## 5. 백오피스: 마크다운 미리보기와 저장

```mermaid
sequenceDiagram
    actor O as 운영자
    participant M as MarkdownField
    participant A as 서버 액션
    participant R as renderPreview<br/>(_pages/problem-edit/lib)
    participant K as @unravel/markdown
    participant S as admin 서비스

    O->>M: 본문 입력
    Note over M: 0.4초 멈출 때까지 기다림(디바운스)
    M->>A: previewMarkdownAction({ source, headingOffset })
    A->>A: requireAdmin()
    A->>R: renderPreview(input)
    Note over R: zod: 길이 한도(2만 자), headingOffset 0~3
    R->>K: renderMarkdown
    Note over K: remark → KaTeX → Shiki → 제목 id<br/>→ sanitize → React 요소
    K-->>M: 유저 웹과 같은 모양의 미리보기
    O->>M: 저장
    M->>A: saveProblemAction(input)
    A->>S: adminSaveProblem
    Note over S: 운영자 확인 → validate(problemInputSchema)<br/>→ 주소 이름 중복 확인 → 고치기 또는 만들기
    S-->>A: ProblemFull 또는 AppError(fieldErrors)
    A->>A: revalidatePath("/problems", "/problems/:id")
    A-->>O: 저장 안내 또는 오류 요약으로 초점
```

## 6. 정적 브라우저 데모(Cloudflare Pages)

서버가 없으므로 같은 본문 함수와 같은 서비스를 브라우저에서 부릅니다. 바뀌는 것은 "누가 실행하느냐"뿐입니다.

```mermaid
sequenceDiagram
    actor U as 방문자
    participant CF as Cloudflare Pages<br/>(out/, _redirects, _headers)
    participant D as ProblemDemoPage<br/>(DemoAsync)
    participant B as ProblemBody<br/>(서버 화면과 같은 함수)
    participant G as api()<br/>(shared/api/server.demo.ts)
    participant DB as 브라우저 PGlite<br/>(IndexedDB)

    U->>CF: /problems/thread-total/
    Note over CF: _redirects: /problems/* → /problems/_/ (200)
    CF-->>U: 자리표시 화면의 HTML·JS
    U->>D: 화면이 뜸
    D->>B: load({ segments, search })<br/>주소창에서 slug를 읽어 넘김
    B->>G: getProblem(slug), getSession()
    G->>DB: createLocalGateway → 서비스
    opt 처음 방문
        DB->>CF: /pglite/*.wasm·data 내려받기(약 15MB)
        Note over DB: 마이그레이션 → 시드 → IndexedDB에 저장
    end
    opt 새 판으로 다시 방문
        Note over DB: 남은 마이그레이션만 적용<br/>(안 되면 처음 상태로 다시 만들고 안내)
    end
    DB-->>B: 문제·사용자
    B-->>D: React 요소
    D-->>U: 문제 화면
    U->>D: 제출·노트 저장 등
    Note over D: 서버 액션 대신 actions.demo.ts가<br/>같은 서비스를 부르고 invalidateDemo()
    D->>B: 데이터 판이 바뀌어 load를 다시 부름
```

- 로그인 토큰은 쿠키 대신 localStorage에 두고, 서명 없는 데모 토큰(`auth/token.demo.ts`)을 씁니다.
- `redirect()`·`notFound()`는 본문이 던진 것을 `DemoAsync`가 그리는 중에 다시 던져 Next.js가 처리합니다.

## 7. 화면 전환과 단계별 해설

```mermaid
sequenceDiagram
    actor U as 학습자
    participant T as ProblemTable<br/>(목록)
    participant V as 브라우저 View Transition
    participant P as ProblemPage<br/>(상세)
    participant R as StepReveal
    participant G as stepReveal 제너레이터<br/>(@unravel/domain)
    participant LS as localStorage

    U->>T: 문제 제목 클릭
    Note over T,P: 두 화면의 제목이 같은 이름<br/>ViewTransition name="problem-title-:slug"
    T->>V: 이전 화면의 제목 자리 기억
    V->>P: 새 화면의 제목 자리로 이어서 움직임
    Note over V: 움직임 줄이기를 켜면<br/>::view-transition-*의 animation: none
    P->>LS: useStoredNumber("steps::slug")
    LS-->>R: 이전에 펼친 단계 수(key로 새로 시작)
    U->>R: "N단계 보기"
    R->>G: next("next")
    G-->>R: { revealed, visible, next, done }
    R->>LS: writeNumber(펼친 단계 수)
    R-->>U: 새 단계 제목으로 초점 이동, 진행 알림(role="status")
```
