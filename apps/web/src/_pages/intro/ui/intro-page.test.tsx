import { render, screen } from "@testing-library/react";
import { IntroPage, introMetadata } from "./intro-page";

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
});

describe("인트로 화면", () => {
  it("제목과 START 링크가 있고, START는 메인 화면으로 이동한다", () => {
    render(<IntroPage />);
    expect(screen.getByRole("heading", { level: 1, name: /Unravel/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^START/ })).toHaveAttribute("href", "/");
  });

  it("검색에는 내놓지 않고 정식 주소는 첫 화면으로 가리킨다", () => {
    expect(introMetadata.robots).toEqual({ index: false, follow: true });
    expect(introMetadata.alternates?.canonical).toBe("/");
  });
});
