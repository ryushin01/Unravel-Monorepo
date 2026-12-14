// 백오피스 로그인 화면의 안내: 주소의 오류(?error=)는 바로 읽어 주고(role="alert"), 데모 초기화(?reset=1) 뒤에는 상태 안내를 보입니다.
import { render, screen } from "@testing-library/react";
import { NoticeView } from "./notice-view";

// "오프라인 데이터" 안내는 서버에서 연결 상태를 확인하는 컴포넌트라 여기서는 비워 둡니다.
jest.mock("@/shared/ui/index.server", () => ({ DataNotice: () => null }));

describe("NoticeView", () => {
  it("주소에 오류가 있으면 경고로 보이고, 200자까지만 보인다", () => {
    render(<NoticeView params={{ error: `운영자만 들어올 수 있습니다.${"가".repeat(300)}` }} />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/^운영자만 들어올 수 있습니다\./);
    expect(alert.textContent).toHaveLength(200);
  });

  it("오류가 문자열이 아니면(같은 이름이 여러 번) 보이지 않는다", () => {
    render(<NoticeView params={{ error: ["a", "b"] }} />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("데모 데이터를 초기화하고 돌아오면 상태 안내를 보인다", () => {
    render(<NoticeView params={{ reset: "1" }} />);
    expect(screen.getByRole("status")).toHaveTextContent("데모 데이터를 처음 상태로 되돌렸습니다.");
  });
});
