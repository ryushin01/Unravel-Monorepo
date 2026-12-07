// 정적 데모 빌드에서 actions.ts(서버 액션) 대신 쓰이는 파일입니다.
import { navigateDemo } from "@/shared/api";
import { type ActionResult, api, runAction, sessionToken } from "@/shared/api/index.server";
import { problemSlugsFrom } from "./problem-order";

// 만들기 폼의 상태입니다.
export type CreateState = ActionResult<null> | null;

// 코딩 테스트를 만듭니다. 이 브라우저의 데모 DB에 저장됩니다.
export async function createAssessmentAction(
  _prev: CreateState,
  form: FormData,
): Promise<CreateState> {
  const token = await sessionToken();
  const result = await runAction(() =>
    api().createAssessment(token, {
      title: form.get("title"),
      description: form.get("description") ?? "",
      durationMinutes: form.get("durationMinutes"),
      // 고른 순서(없으면 체크박스 값)를 배열로 받습니다(problem-order.ts).
      problemSlugs: problemSlugsFrom(form),
    }),
  );
  if (!result.ok) return result;
  // 방금 만든 테스트의 화면으로 옮깁니다.
  return navigateDemo(`/company/${result.data.id}?created=1`);
}
