import { z } from "zod";
import { AppError, fieldErrorsOf, isAppError, runAction, validate } from "./errors";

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

  it("서버 액션 결과: 성공은 data로, 업무 오류는 문구와 필드 오류로, 모르는 오류는 일반 문구로 돌려준다", async () => {
    expect(await runAction(async () => 7)).toEqual({ ok: true, data: 7 });
    expect(
      await runAction(async () => {
        throw new AppError("CONFLICT", "이미 쓰는 주소 이름입니다.", { slug: "겹칩니다." });
      }),
    ).toEqual({
      ok: false,
      message: "이미 쓰는 주소 이름입니다.",
      fieldErrors: { slug: "겹칩니다." },
    });
    // 예상하지 못한 오류는 내용을 화면에 내보내지 않고 기록만 한다.
    const logged = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(
      await runAction(async () => {
        throw new Error("DB 연결 문자열이 담긴 내부 오류");
      }),
    ).toEqual({
      ok: false,
      message: "요청을 처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.",
      fieldErrors: {},
    });
    expect(logged).toHaveBeenCalledTimes(1);
    logged.mockRestore();
  });
});
