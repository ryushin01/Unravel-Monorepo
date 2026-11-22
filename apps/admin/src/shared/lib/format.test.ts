import { formatDateTime, percent } from "./format";

describe("표시 형식", () => {
  it("한국 시간으로 날짜를 적는다", () => {
    expect(formatDateTime("2026-11-22T00:30:00Z")).toMatch(/11월 22일/);
  });

  it("비율은 0으로 나누지 않는다", () => {
    expect(percent(1, 4)).toBe("25%");
    expect(percent(0, 0)).toBe("—");
  });
});
