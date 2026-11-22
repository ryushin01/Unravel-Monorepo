import { isAppError } from "@unravel/core";
import { api, sessionToken } from "@/shared/api/index.server";

/** 내 제출 기록(TanStack Query가 부름). 로그인 쿠키로 사용자를 알아본다. */
export async function GET(request: Request) {
  const problem = new URL(request.url).searchParams.get("problem")?.slice(0, 60) || undefined;
  try {
    return Response.json(await api().listMySubmissions(await sessionToken(), problem), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (isAppError(error) && error.code === "UNAUTHORIZED")
      return Response.json([], { status: 401 });
    throw error;
  }
}
