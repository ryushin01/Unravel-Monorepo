# 보안 정책

## 취약점 제보

- 저장소 **Security 탭 → Report a vulnerability**로 비공개 제보해 주세요.
- **공개 이슈나 PR에 취약점 내용을 쓰지 마세요.**
- 제보에는 취약점이 생기는 화면 주소(또는 API 경로), 재현 단계, 예상되는 영향을 적어 주세요.

이 프로젝트는 문제·해설을 직접 만든 공개 데모(포트폴리오)입니다. 데모에는 실제 개인정보가 없고 시드 데이터만 있습니다.

## 지키는 기준(코드에서 확인한 것)

- **사용자 코드는 서버에서 실행하지 않습니다.** 채점은 브라우저의 Web Worker(`/judge/worker.js`)에서만 하고, 이 응답에는 네트워크를 모두 막는 따로 된 CSP(`connect-src 'none'`)를 붙입니다. 서버에서 eval·vm·child_process로 사용자 코드를 돌리는 경로를 만들지 않습니다(`docs/judge.md`). 기업 코딩 테스트의 재채점도 같은 워커로 합니다.
- **보안 헤더**(`packages/config/security-headers.mjs`): `Content-Security-Policy`(`default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`. 유저 웹에 함께 실린 Storybook(`/storybook/`)에서만 같은 출처 프레임을 허용합니다. `script-src`의 `'unsafe-inline'`은 Cache Components(`use cache`)의 정적 껍데기와 nonce를 함께 쓸 수 없어서입니다. 두 Next.js 앱 모두 `X-Powered-By`를 끕니다.
- **인증**: 로그인하면 JWT(HS256, 7일)를 httpOnly 쿠키에 둡니다(`unravel_session`, 백오피스 `unravel_admin_session`). 비밀번호는 scrypt로 저장하고 로그인 실패 문구는 계정 유무를 드러내지 않습니다. 권한(`requireActor`)과 입력 검증(`validate`)은 서비스(`@unravel/core`)에만 둡니다. 백오피스는 운영자만 들어옵니다.
- **비밀값**: `.env*`(`.env.example` 제외)는 커밋하지 않습니다. 데모가 아닌 운영에서 `JWT_SECRET`(32자 이상)이 없으면 서버가 시작하지 않습니다. 데모의 서명 키는 데모 시드에만 쓰는 공개 값입니다.
- **입력 검증**: 폼·URL·API 응답·Tiptap JSON은 `@unravel/domain`의 zod 스키마로 검증합니다.
- **마크다운**: 문제·해설은 unified·rehype 파이프라인에서 sanitize 스키마(`packages/markdown/src/schema.ts`)를 거친 뒤 보여 줍니다.
- **의존성**: Dependabot 경고를 확인하고, 취약한 하위 의존은 `package.json`의 `resolutions`로 올립니다.
