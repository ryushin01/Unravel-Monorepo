import { render, screen, within } from "@testing-library/react";
import { chapters, HorizonJourney } from "./horizon-journey";

jest.mock("next/link", () => ({
  __esModule: true,
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

beforeAll(() => {
  // jsdom에는 캔버스가 없다. 장면은 그리지 않고 건너뛴다.
  HTMLCanvasElement.prototype.getContext = () => null;
  window.matchMedia = (query: string) => ({
    matches: true,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
  window.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
});

describe("첫 화면 여정", () => {
  it("장마다 제목을 두고, 장 이동 링크와 계기판을 보여 준다", () => {
    render(
      <HorizonJourney
        problemCount={12}
        acceptedRate={62}
        finale={<button type="button">학습자로 둘러보기</button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: /Unravel/ })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(chapters.length - 1);
    const nav = screen.getByRole("navigation", { name: "장 이동" });
    expect(within(nav).getAllByRole("link")).toHaveLength(chapters.length);
    expect(within(nav).getAllByRole("link")[0]).toHaveAttribute("aria-current", "step");
    const hud = screen.getByLabelText("여정 계기판");
    expect(hud).toHaveTextContent("12 매듭");
    expect(hud).toHaveTextContent("62%");
    expect(screen.getByRole("button", { name: "학습자로 둘러보기" })).toBeInTheDocument();
  });
});
