import type { Role } from "@unravel/domain";

/** 로그인한 뒤 역할마다 처음 보여 줄 화면 */
export const homeOf: Record<Role, string> = {
  learner: "/problems",
  company: "/company",
  admin: "/problems",
};

/** 돌아갈 주소는 이 사이트 안의 경로만 허용한다(열린 리디렉트 방지). */
export function safeNext(value: FormDataEntryValue | null): string | null {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? value
    : null;
}
