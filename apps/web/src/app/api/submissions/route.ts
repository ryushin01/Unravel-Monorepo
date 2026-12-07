// 내 제출 기록을 JSON으로 돌려주는 라우트 핸들러입니다. 주소는 /api/submissions이고, 브라우저의 TanStack Query가 부릅니다.
// app 폴더에서 route.ts라는 이름의 파일은 화면이 아니라 "응답을 직접 만드는 서버 함수"가 됩니다.
import { isAppError } from "@unravel/core";
import { api, sessionToken } from "@/shared/api/index.server";

// 함수 이름이 곧 HTTP 메서드입니다. GET 요청이 오면 이 함수가 실행됩니다.
export async function GET(request: Request) {
  // 주소 뒤의 ?problem=값을 읽습니다. 너무 긴 값은 60자에서 자르고, 비어 있으면 undefined(조건 없음)로 둡니다.
  const problem = new URL(request.url).searchParams.get("problem")?.slice(0, 60) || undefined;
  try {
    // 로그인 쿠키에서 꺼낸 토큰으로 "누구의 기록인지"를 서버가 정합니다. 브라우저가 보낸 사용자 id는 믿지 않습니다.
    return Response.json(await api().listMySubmissions(await sessionToken(), problem), {
      // no-store는 "이 응답을 어디에도 저장하지 말라"는 뜻입니다. 사람마다 다른 내용이라 캐시하면 안 됩니다.
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    // 로그인하지 않았으면 오류 화면 대신 빈 목록과 401(인증 필요)을 돌려줍니다.
    if (isAppError(error) && error.code === "UNAUTHORIZED")
      return Response.json([], { status: 401 });
    // 그 밖의 오류는 숨기지 않고 다시 던져 Next.js가 500으로 처리하게 합니다.
    throw error;
  }
}
