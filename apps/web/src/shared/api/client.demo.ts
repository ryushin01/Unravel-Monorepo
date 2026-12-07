// 정적 데모(브라우저 데모) 빌드에서 client.ts 대신 쓰이는 파일입니다.
// 정적 데모에는 서버가 없어 /api/* 라우트 핸들러도 없습니다. 그래서 openapi-fetch 클라이언트와 "같은 모양"의 객체를 만들고,
// 그 안에서 브라우저 안의 서비스(PGlite)를 바로 부릅니다. 부르는 쪽 코드는 한 글자도 바꾸지 않아도 됩니다.
import type { Submission } from "@unravel/domain";
import { api, sessionToken } from "./server.demo";

// 정적 데모에는 실제 경로가 없으므로 빈 표로 둡니다. Record<string, never>는 "키가 하나도 없는 객체"라는 뜻입니다.
export type WebApiPaths = Record<string, never>;

// GET에 넘기는 두 번째 인자의 모양입니다. client.ts에서 쓰는 것과 같게 맞췄습니다.
type Query = { params: { query: { problem?: string } }; cache?: RequestCache };

export const apiClient = {
  // 진짜 클라이언트처럼 { data, response }를 돌려줍니다. 부르는 쪽은 response.ok로 성공 여부를 봅니다.
  async GET(
    _path: "/submissions",
    { params }: Query,
  ): Promise<{ data: Submission[] | undefined; response: Response }> {
    try {
      // 로그인 토큰을 읽어 내 제출 기록을 가져옵니다. problem이 있으면 그 문제의 기록만 옵니다.
      const data = await api().listMySubmissions(await sessionToken(), params.query.problem);
      // 성공하면 상태 코드 200짜리 빈 응답을 함께 돌려줍니다.
      return { data, response: new Response(null, { status: 200 }) };
    } catch {
      // 로그인하지 않았거나 오류가 나면 401(인증 필요)로 답합니다. 진짜 API와 같은 동작입니다.
      return { data: undefined, response: new Response(null, { status: 401 }) };
    }
  },
};
