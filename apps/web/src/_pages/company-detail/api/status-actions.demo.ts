// 정적 데모 빌드에서 status-actions.ts(서버 액션) 대신 쓰이는 파일입니다.
import { invalidateDemo } from "@/shared/api";
import { api, runAction, sessionToken } from "@/shared/api/index.server";

// 진행 중 ↔ 마감을 바꿉니다.
export async function setStatusAction(form: FormData): Promise<void> {
  const token = await sessionToken();
  const id = String(form.get("id") ?? "");
  await runAction(() => api().setAssessmentStatus(token, id, form.get("status")));
  // 데이터가 바뀌었다고 알려 화면이 다시 읽게 합니다.
  invalidateDemo();
}
