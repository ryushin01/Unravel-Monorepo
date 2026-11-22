import Cookies from "js-cookie";
import { readDraft, readEditorFont, writeDraft, writeEditorFont } from "./prefs";

describe("브라우저 설정", () => {
  it("편집기 글자 크기는 허용한 값만 쿠키에서 읽는다", () => {
    expect(readEditorFont()).toBe(14);
    writeEditorFont(18);
    expect(readEditorFont()).toBe(18);
    Cookies.set("unravel_editor_font", "99");
    expect(readEditorFont()).toBe(14);
  });

  it("문제별 작성 중인 코드를 저장하고 다시 읽는다", () => {
    expect(readDraft("count-knots")).toBeNull();
    writeDraft("count-knots", "function solution() {}");
    expect(readDraft("count-knots")).toBe("function solution() {}");
  });
});
