import { act, render, screen } from "@testing-library/react";
import { Component, type ReactNode } from "react";
import { invalidateDemo } from "../api";
import { DemoAsync, type DemoRoute } from "./demo-async";

jest.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null };
  static getDerivedStateFromError(error: Error) {
    return { error: error.message };
  }
  render() {
    return this.state.error ? <p role="alert">{this.state.error}</p> : this.props.children;
  }
}

describe("DemoAsync(정적 데모)", () => {
  beforeEach(() => window.history.replaceState(null, "", "/problems/two-sum/?tab=steps"));

  it("불러오는 동안 대신 보일 내용을 보이고, 주소창의 경로·검색어로 본문을 그린다", async () => {
    let route: DemoRoute | null = null;
    const load = async (current: DemoRoute) => {
      route = current;
      return <h1>{current.segments[1]}</h1>;
    };
    render(<DemoAsync load={load} fallback={<p>불러오는 중…</p>} />);
    expect(screen.getByText("불러오는 중…")).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: "two-sum" })).toBeInTheDocument();
    expect(route).toEqual({ segments: ["problems", "two-sum"], search: { tab: "steps" } });
  });

  it("데이터가 바뀌었다고 알리면(invalidateDemo) 다시 불러 그린다", async () => {
    let count = 0;
    const load = async () => {
      count += 1;
      return <p>{`${count}번째`}</p>;
    };
    render(<DemoAsync load={load} />);
    expect(await screen.findByText("1번째")).toBeInTheDocument();
    act(() => invalidateDemo());
    expect(await screen.findByText("2번째")).toBeInTheDocument();
  });

  it("본문이 던진 오류는 렌더링 중에 다시 던져 오류 경계가 받는다", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const load = async (): Promise<ReactNode> => {
      throw new Error("없는 문제입니다");
    };
    render(
      <Boundary>
        <DemoAsync load={load} />
      </Boundary>,
    );
    expect(await screen.findByRole("alert")).toHaveTextContent("없는 문제입니다");
  });
});
