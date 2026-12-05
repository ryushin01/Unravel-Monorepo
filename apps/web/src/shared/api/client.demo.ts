import type { Submission } from "@unravel/domain";
import { api, sessionToken } from "./server.demo";

// 정적 데모 빌드에서 client.ts 대신 쓰인다. 같은 출처의 Next 라우트 핸들러(/api/*)가 없으므로
// openapi-fetch 클라이언트와 같은 모양으로 브라우저 안의 서비스를 바로 부른다.

export type WebApiPaths = Record<string, never>;

type Query = { params: { query: { problem?: string } }; cache?: RequestCache };

export const apiClient = {
  async GET(
    _path: "/submissions",
    { params }: Query,
  ): Promise<{ data: Submission[] | undefined; response: Response }> {
    try {
      const data = await api().listMySubmissions(await sessionToken(), params.query.problem);
      return { data, response: new Response(null, { status: 200 }) };
    } catch {
      return { data: undefined, response: new Response(null, { status: 401 }) };
    }
  },
};
