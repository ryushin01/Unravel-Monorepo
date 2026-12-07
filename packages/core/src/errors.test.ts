import { z } from "zod";
import { AppError, fieldErrorsOf, isAppError, validate } from "./errors";

describe("입력 오류 모으기", () => {
  it("필드마다 첫 메시지만 남기고, 경로가 없는 오류는 폼 전체(_form)에 건다", () => {
    const errors = fieldErrorsOf([
      { path: ["title"], message: "제목을 입력해 주세요." },
      { path: ["title"], message: "두 번째 메시지" },
      { path: ["steps", 0, "title"], message: "단계 제목을 입력해 주세요." },
      { path: [], message: "입력값이 서로 맞지 않습니다." },
    ]);
    expect(errors).toEqual({
      title: "제목을 입력해 주세요.",
      "steps.0.title": "단계 제목을 입력해 주세요.",
      _form: "입력값이 서로 맞지 않습니다.",
    });
  });

  it("검사를 통과하면 값을 돌려주고, 실패하면 필드별 메시지를 담은 VALIDATION 오류를 던진다", () => {
    const schema = z.object({ name: z.string().min(2, "이름은 2자 이상입니다.") });
    expect(validate(schema, { name: "한결" })).toEqual({ name: "한결" });
    let thrown: unknown;
    try {
      validate(schema, { name: "" });
    } catch (error) {
      thrown = error;
    }
    expect(isAppError(thrown)).toBe(true);
    expect(thrown).toMatchObject({
      code: "VALIDATION",
      fieldErrors: { name: "이름은 2자 이상입니다." },
    });
    expect(isAppError(new Error("다른 오류"))).toBe(false);
    expect(new AppError("NOT_FOUND", "없음").fieldErrors).toEqual({});
  });
});
