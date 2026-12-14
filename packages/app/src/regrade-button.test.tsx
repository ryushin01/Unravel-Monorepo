// 다시 채점 버튼: 받아 온 사례로 브라우저에서 다시 돌려, 기록과 같으면 상태 안내(role="status")로,
// 다르거나 사례를 받지 못하면 바로 읽어 주는 경고(role="alert")로 알립니다.

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CaseResult } from "@unravel/domain";
import { RegradeButton } from "./regrade-button";

// 실제 워커 대신, 사례마다 미리 정한 결과를 돌려주는 가짜 채점기입니다.
const results: CaseResult[] = [];
jest.mock("@unravel/judge", () => ({ runCases: async () => results }));

const pass: CaseResult = { status: "passed", durationMs: 1, logs: [] };
const fail: CaseResult = { status: "failed", durationMs: 1, logs: [] };
const cases = { ok: true as const, data: { cases: [], timeLimitMs: 2000 } };

function setup(loadCases: Parameters<typeof RegradeButton>[0]["loadCases"]) {
  render(
    <RegradeButton slug="two" code="x" recorded={{ passed: 2, total: 2 }} loadCases={loadCases} />,
  );
  return userEvent.setup().click(screen.getByRole("button", { name: "브라우저에서 다시 채점" }));
}

describe("RegradeButton", () => {
  beforeEach(() => results.splice(0));

  it("다시 돌린 결과가 기록과 같으면 같다고 알린다", async () => {
    results.push(pass, pass);
    await setup(async () => cases);
    expect(await screen.findByRole("status")).toHaveTextContent(
      "다시 채점: 정답, 2개 가운데 2개 통과 — 기록과 같습니다.",
    );
  });

  it("결과가 다르면 다르다고 알린다", async () => {
    results.push(pass, fail);
    await setup(async () => cases);
    expect(await screen.findByRole("alert")).toHaveTextContent(/기록과 다릅니다/);
  });

  it("사례를 받지 못하면 그 이유를 알리고 버튼을 다시 쓸 수 있게 한다", async () => {
    await setup(async () => ({ ok: false, message: "권한이 없습니다." }));
    expect(await screen.findByRole("alert")).toHaveTextContent("권한이 없습니다.");
    expect(screen.getByRole("button", { name: "브라우저에서 다시 채점" })).toBeEnabled();
  });
});
