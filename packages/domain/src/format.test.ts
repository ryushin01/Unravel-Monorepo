import { formatDateTime, pad2, percent } from "./format";

describe("화면 글자 도우미", () => {
  it("ISO 시각을 한국 시간으로 적는다", () => {
    // UTC 00:30은 한국 시간 같은 날 09:30이다.
    expect(formatDateTime("2026-11-22T00:30:00Z")).toMatch(/11월 22일/);
    expect(formatDateTime("2026-11-22T00:30:00Z")).toMatch(/09:30/);
    // UTC 15:30은 한국 시간으로 다음 날이다.
    expect(formatDateTime("2026-11-22T15:30:00Z")).toMatch(/11월 23일/);
  });

  it("비율은 반올림한 퍼센트로, 나눌 수가 0이면 줄표로 적는다", () => {
    expect(percent(1, 4)).toBe("25%");
    expect(percent(2, 3)).toBe("67%");
    expect(percent(0, 0)).toBe("—");
  });

  it("숫자를 두 자리로 맞춘다", () => {
    expect(pad2(3)).toBe("03");
    expect(pad2(12)).toBe("12");
    expect(pad2(100)).toBe("100");
  });
});
