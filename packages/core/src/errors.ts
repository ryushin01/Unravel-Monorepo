// 서비스가 던지는 오류와, 그것을 화면에 돌려줄 모양으로 바꾸는 도우미입니다.
// 오류의 종류입니다: 로그인 필요, 권한 없음, 없음, 입력 오류, 충돌(이미 있음·이미 끝남).
export type AppErrorCode = "UNAUTHORIZED" | "FORBIDDEN" | "NOT_FOUND" | "VALIDATION" | "CONFLICT";

// 오류 종류를 HTTP 상태 코드로 바꾸는 표입니다. Record<AppErrorCode, number>라 종류를 더하고 빠뜨리면 타입 오류가 납니다.
export const httpStatusOf: Record<AppErrorCode, number> = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION: 400,
  CONFLICT: 409,
};

// 서비스가 던지는 오류입니다. NestJS의 오류 필터와 Next.js의 서버 액션이 같은 코드를 보고 사용자 문구로 바꿉니다.
export class AppError extends Error {
  readonly code: AppErrorCode;
  // 칸별 오류입니다(칸 이름 → 문구). 폼이 칸마다 문구를 보여 줄 때 씁니다.
  readonly fieldErrors: Record<string, string>;

  constructor(code: AppErrorCode, message: string, fieldErrors: Record<string, string> = {}) {
    // 부모 클래스(Error)에 문구를 넘깁니다.
    super(message);
    this.name = "AppError";
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

// 값이 AppError인지 확인합니다. "error is AppError"는 true일 때 TypeScript가 그 타입으로 알게 합니다(타입 가드).
export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

// zod가 알려 준 문제 목록에서, 칸마다 첫 문구만 모읍니다.
export function fieldErrorsOf(
  issues: readonly { path: readonly PropertyKey[]; message: string }[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    // 경로를 점으로 이어 칸 이름을 만듭니다(예: steps.0.title). 경로가 없으면 폼 전체의 오류(_form)입니다.
    const key = issue.path.map(String).join(".") || "_form";
    // ??= 로 그 칸에 아직 문구가 없을 때만 넣습니다(첫 문구만 남깁니다).
    errors[key] ??= issue.message;
  }
  return errors;
}

// zod 스키마로 값을 확인합니다. 통과하면 타입이 정해진 값을 돌려주고, 실패하면 칸별 문구를 담은 VALIDATION 오류를 던집니다.
// 서비스 함수는 모두 이 함수로 시작합니다. 밖에서 온 값(unknown)이 여기서 안전한 타입이 됩니다.
export function validate<T>(
  // zod 전체를 가져오지 않고 "safeParse를 가진 것"이라는 모양만 요구합니다.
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

// 서버 액션(또는 정적 데모의 브라우저 함수)이 화면에 돌려주는 결과입니다. 성공이면 data, 실패면 문구와 칸별 오류입니다.
// 오류를 던지지 않고 값으로 돌려주므로, 화면은 try/catch 없이 ok만 보면 됩니다.
export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; fieldErrors: Record<string, string> };

// 함수를 실행하고 결과를 ActionResult로 감쌉니다.
export async function runAction<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (error) {
    // 서비스가 일부러 던진 오류는 그 문구를 그대로 보여 줍니다.
    if (isAppError(error))
      return { ok: false, message: error.message, fieldErrors: error.fieldErrors };
    // 예상하지 못한 오류는 서버 로그에 남기고, 화면에는 자세한 내용 없이 일반 문구만 돌려줍니다(내부 정보가 새지 않게).
    console.error(error);
    return {
      ok: false,
      message: "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
      fieldErrors: {},
    };
  }
}
