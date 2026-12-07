// 브라우저(클라이언트 컴포넌트)가 서버에 데이터를 달라고 할 때 쓰는 창구입니다.
// fetch를 직접 쓰면 주소·응답 모양을 틀려도 실행해 봐야 알지만, openapi-fetch는 API 명세에서 만든 타입으로 컴파일할 때 잡아 줍니다.
// ApiPaths는 NestJS API의 명세(openapi.json)에서 자동으로 만든 "주소 → 요청·응답 모양" 타입입니다.
import type { ApiPaths } from "@unravel/domain";
// createClient는 그 타입을 받아 GET·POST 같은 함수를 가진 클라이언트를 만들어 줍니다.
import createClient from "openapi-fetch";

// 브라우저가 부르는 같은 출처의 Next 라우트 핸들러(/api/*) 경로 목록입니다.
// 라우트 핸들러는 NestJS API의 경로와 모양을 그대로 따르고 앞에 /api만 붙입니다.
// 예: GET /api/submissions → Gateway.listMySubmissions → NestJS GET /submissions(API_URL이 없으면 같은 프로세스의 서비스).
// 웹이 실제로 내놓은 경로·메서드만 Pick으로 골라 두었기 때문에, 없는 경로를 부르면 타입 오류가 납니다.
export type WebApiPaths = {
  "/submissions": Pick<ApiPaths["/submissions"], "parameters" | "get">;
};

// 같은 출처로만 요청하므로 보안 헤더(CSP connect-src 'self') 안에서 동작합니다.
export const apiClient = createClient<WebApiPaths>({
  baseUrl: "/api",
  // fetch를 "부를 때마다" 찾도록 함수로 감쌉니다. 그래야 테스트나 런타임이 globalThis.fetch를 바꿔 끼운 것을 씁니다.
  fetch: (request) => globalThis.fetch(request),
});
