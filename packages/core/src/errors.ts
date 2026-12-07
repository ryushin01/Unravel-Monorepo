export type AppErrorCode = "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "CONFLICT";

export const httpStatusOf: Record<AppErrorCode, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION: 400,
  CONFLICT: 409,
};

/** 서비스가 던지는 오류. NestJS 필터와 Next.js 서버 액션이 같은 코드를 사용자 문구로 바꾼다. */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly fieldErrors: Record<string, string>;

  constructor(code: AppErrorCode, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/** zod 오류의 첫 메시지를 필드별로 모은다. */
export function fieldErrorsOf(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.map(String).join(".") || "_form";
    errors[key] ??= issue.message;
  }
  return errors;
}

/** zod 스키마로 검사하고, 실패하면 필드별 메시지를 담은 VALIDATION 오류를 던진다. */
export function validate<T>(
  schema: {
    safeParse: (value: unknown) =>
      | { success: true; data: T }
      | {
          success: false;
          error: { issues: readonly { path: readonly PropertyKey[]; message: string }[] };
        };
  },
  value: unknown,
): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fieldErrors = fieldErrorsOf(result.error.issues);
  throw new AppError("VALIDATION", "입력값을 확인해 주세요.", fieldErrors);
}

/** 서버 액션(또는 정적 데모의 브라우저 함수)이 화면에 돌려주는 결과. 성공이면 data, 실패면 문구와 필드별 오류. */
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors: Record<string, string> };

/** 서비스 오류를 화면에 보일 문구로 바꾼다. 예상하지 못한 오류는 기록하고 일반 문구를 돌려준다. */
export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    if (isAppError(error))
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    console.error(error);
    return {
      ok: false,
      message: "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
      fieldErrors: {},
    };
  }
}
