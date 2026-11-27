import type { ApiPaths } from "@unravel/domain";
import createClient from "openapi-fetch";

/**
 * 브라우저가 부르는 같은 출처의 Next 라우트 핸들러(`/api/*`) 경로.
 * 라우트 핸들러는 NestJS API(apps/api/openapi.json)의 경로와 모양을 그대로 따르고 앞에 `/api`만 붙인다.
 * 예: `GET /api/submissions` → Gateway.listMySubmissions → NestJS `GET /submissions`(API_URL이 없으면 같은 프로세스의 서비스).
 * 웹이 실제로 내놓은 경로·메서드만 골라 두어 없는 경로를 부르면 타입 오류가 난다.
 */
export type WebApiPaths = {
  "/submissions": Pick<ApiPaths["/submissions"], "parameters" | "get">;
};

/** 같은 출처라 CSP connect-src 'self' 안에서 동작한다. fetch는 부를 때마다 찾아 테스트·런타임이 바꾼 것을 쓴다. */
export const apiClient = createClient<WebApiPaths>({
  baseUrl: "/api",
  fetch: (request) => globalThis.fetch(request),
});
