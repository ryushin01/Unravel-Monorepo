# @unravel/app

유저 웹(`apps/web`)과 백오피스(`apps/admin`) 두 Next.js 앱이 똑같이 쓰던 클라이언트 코드를 한 곳에 모은 패키지입니다.

- `@unravel/app/demo`: 정적 데모의 데이터 판 번호(`invalidateDemo`·`subscribeDemo`·`demoVersion`)와 주소 옮기기(`navigateDemo`)
- `@unravel/app/demo-async`: 서버 화면 본문을 브라우저에서 불러 그리는 `DemoAsync`(정적 데모 전용)
- `@unravel/app/regrade-button`: 기록된 코드를 브라우저 워커에서 다시 채점하는 `RegradeButton`(사례를 받아 오는 함수는 앱이 넘김)

`"use client"` 모듈마다 따로 내보내 번들에 필요한 것만 들어가게 했습니다. 각 앱의 `shared/api/demo.ts`·`shared/ui/demo-async.tsx`는 이 패키지를 다시 내보내기만 합니다.
