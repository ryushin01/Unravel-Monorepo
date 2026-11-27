import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import type { Submission } from "@unravel/domain";
import { SubmissionHistory } from "./submission-history";

const submission: Submission = {
  id: "8b0e7a4c-1f0d-4a8e-9d6b-2f1c3e5a7b90",
  problemSlug: "two-sum",
  problemTitle: "두 수의 합",
  userName: "학습자",
  verdict: "accepted",
  passed: 5,
  total: 5,
  durationMs: 12,
  createdAt: "2026-11-27T01:00:00.000Z",
  attemptId: null,
};

const requests: Request[] = [];
const originalFetch = globalThis.fetch;

function respondWith(body: unknown, status = 200) {
  globalThis.fetch = async (input) => {
    if (input instanceof Request) requests.push(input);
    return new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  };
}

function renderHistory() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SubmissionHistory slug="two sum/1" />
    </QueryClientProvider>,
  );
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  requests.length = 0;
});

describe("SubmissionHistory", () => {
  it("이 문제의 내 제출 기록을 같은 출처 /api/submissions에서 받아 표로 보여 준다", async () => {
    respondWith([submission]);
    renderHistory();

    const table = await screen.findByRole("table", { name: "내 제출 기록" });
    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(2);
    expect(within(rows[1] ?? table).getByText("5 / 5")).toBeInTheDocument();
    expect(within(rows[1] ?? table).getByText("12ms")).toBeInTheDocument();

    expect(requests).toHaveLength(1);
    const url = new URL(requests[0]?.url ?? "");
    expect(url.pathname).toBe("/api/submissions");
    expect(url.searchParams.get("problem")).toBe("two sum/1");
    expect(requests[0]?.method).toBe("GET");
    expect(requests[0]?.cache).toBe("no-store");
  });

  it("제출이 없으면 빈 상태 안내를 보여 준다", async () => {
    respondWith([]);
    renderHistory();
    expect(await screen.findByText("아직 제출이 없습니다.")).toBeInTheDocument();
  });

  it("로그인하지 않아 401이면 오류를 알린다", async () => {
    respondWith([], 401);
    renderHistory();
    expect(await screen.findByRole("alert")).toHaveTextContent("제출 기록을 불러오지 못했습니다.");
  });

  it("응답이 제출 기록 형식이 아니면 표를 그리지 않고 오류를 알린다", async () => {
    respondWith([{ id: "not-a-uuid" }]);
    renderHistory();
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
