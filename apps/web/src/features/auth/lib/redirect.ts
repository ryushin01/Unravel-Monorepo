// 로그인한 뒤 어디로 보낼지를 정하는 도우미입니다. 서버 액션(actions.ts)과 정적 데모(actions.demo.ts)가 같이 씁니다.
// "use server" 파일은 async 함수만 내보낼 수 있어서, 이런 값과 보통 함수는 따로 둔 파일에 있어야 합니다.
import type { Role } from "@unravel/domain";

// 역할마다 로그인 뒤 처음 보여 줄 화면입니다. Record<Role, string>이라 역할이 늘면 여기를 채우지 않았을 때 타입 오류가 납니다.
export const homeOf: Record<Role, string> = {
  learner: "/problems",
  company: "/company",
  admin: "/problems",
};

// 로그인 뒤 돌아갈 주소(next)는 이 사이트 안의 경로만 허용합니다.
// 그대로 믿으면 "?next=https://나쁜사이트"로 사용자를 밖으로 보내는 데 악용됩니다(열린 리디렉트).
export function safeNext(value: FormDataEntryValue | null): string | null {
  // "/"로 시작해야 하고, "//"로 시작하면 안 됩니다. "//example.com"은 다른 사이트를 가리키는 주소이기 때문입니다.
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : null;
}
