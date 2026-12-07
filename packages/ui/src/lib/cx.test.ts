import { cx } from "./cx";

describe("cx", () => {
  it("참인 이름만 공백으로 잇는다", () => {
    expect(cx("a", false, "b", undefined, null, "", "c")).toBe("a b c");
    expect(cx()).toBe("");
    expect(cx(undefined, false)).toBe("");
  });
});
