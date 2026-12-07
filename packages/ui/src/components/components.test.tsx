import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { sampleEditorial, sampleStatement } from "../stories/fixtures";
import { VerdictBadge } from "./badge";
import { CaseResults } from "./case-results";
import { CodeEditor } from "./code-editor";
import { EditorialReveal } from "./editorial-reveal";
import { TextField } from "./field";
import { MarkdownView } from "./markdown-view";
import { StepReveal } from "./step-reveal";

describe("TextField", () => {
  it("레이블로 찾을 수 있고, 오류가 있으면 aria-invalid와 설명이 이어진다", () => {
    render(<TextField label="이메일" error="이메일 형식이 아닙니다." hint="로그인 주소" />);
    const input = screen.getByRole("textbox", { name: "이메일" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("이메일 형식이 아닙니다. 로그인 주소");
  });
});

describe("StepReveal", () => {
  const steps = [
    { title: "읽기", content: <p>첫 단계</p> },
    { title: "코드", content: <p>둘째 단계</p> },
  ];

  it("한 단계씩 펼치고 새 단계 제목으로 초점을 옮긴다", async () => {
    const user = userEvent.setup();
    const onRevealChange = jest.fn();
    render(<StepReveal steps={steps} onRevealChange={onRevealChange} />);
    expect(screen.queryByText("첫 단계")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "1단계 보기 · 읽기" }));
    expect(screen.getByText("첫 단계")).toBeVisible();
    expect(screen.getByRole("heading", { name: /읽기/ })).toHaveFocus();
    expect(onRevealChange).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole("button", { name: "2단계 보기 · 코드" }));
    expect(screen.getByText("모든 단계를 펼쳤습니다.")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("2단계 가운데 2단계까지 펼쳤습니다.");

    await user.click(screen.getByRole("button", { name: "처음부터 다시" }));
    expect(screen.queryByText("첫 단계")).not.toBeInTheDocument();
  });

  it("이전에 본 만큼 이어서 펼치고, 전체보다 크면 전체까지만 펼친다", () => {
    const { unmount } = render(<StepReveal steps={steps} initialRevealed={1} />);
    expect(screen.getByText("첫 단계")).toBeVisible();
    expect(screen.queryByText("둘째 단계")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2단계 보기 · 코드" })).toBeVisible();
    unmount();

    render(<StepReveal steps={steps} initialRevealed={9} />);
    expect(screen.getByText("둘째 단계")).toBeVisible();
    expect(screen.getByText("모든 단계를 펼쳤습니다.")).toBeVisible();
    expect(screen.queryByRole("button", { name: /단계 보기/ })).not.toBeInTheDocument();
  });

  it("해설이 없으면 펼칠 단계가 없다는 안내만 보인다", () => {
    render(<StepReveal steps={[]} />);
    expect(screen.getByText("모든 단계를 펼쳤습니다.")).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

function ControlledEditor() {
  const [value, setValue] = useState("a");
  return <CodeEditor label="풀이 코드" value={value} onChange={setValue} />;
}

describe("CodeEditor", () => {
  it("Tab은 들여쓰기, Esc 다음 Tab은 다음 요소로 이동한다", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ControlledEditor />
        <button type="button">실행</button>
      </>,
    );
    const area = screen.getByRole("textbox", { name: "풀이 코드" });
    await user.click(area);
    await user.keyboard("{End}{Tab}b");
    expect(area).toHaveValue("a  b");
    expect(area).toHaveFocus();

    await user.keyboard("{Escape}{Tab}");
    expect(screen.getByRole("button", { name: "실행" })).toHaveFocus();
  });
});

describe("MarkdownView", () => {
  it("서버 파이프라인 결과를 제목·표·수식(MathML)·이름 있는 코드 영역으로 보여 준다", () => {
    render(<MarkdownView>{sampleStatement}</MarkdownView>);
    expect(screen.getByRole("heading", { level: 3, name: /입력/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "‘입력’ 제목으로 바로 가는 링크" })).toHaveAttribute(
      "href",
      "#md-story-statement-입력",
    );
    expect(screen.getByRole("table", { hidden: true })).toHaveTextContent("돌려줄 값");
    // jsdom은 MathML 요소의 계산된 스타일을 못 구하므로 숨김 판정 없이(hidden) 찾는다. 브라우저 검사는 E2E axe가 맡는다.
    expect(screen.getAllByRole("math", { hidden: true }).length).toBeGreaterThan(0);
    expect(screen.getByRole("region", { name: "JavaScript 코드", hidden: true })).toHaveTextContent(
      'return rope.split("-").filter(Boolean).length;',
    );
    expect(screen.getByText("JavaScript", { selector: "figcaption" })).toBeVisible();
  });
});

describe("CaseResults", () => {
  it("숨은 테스트의 입력과 기대값은 보여 주지 않는다", () => {
    render(
      <CaseResults
        caption="채점 결과"
        rows={[
          {
            testCase: { args: [1], expected: 2 },
            result: { status: "passed", actual: "2", durationMs: 1, logs: [] },
          },
          { testCase: null, result: { status: "failed", actual: "999", durationMs: 1, logs: [] } },
        ]}
      />,
    );
    const table = screen.getByRole("table", { name: "채점 결과" });
    expect(table).toHaveTextContent("예시 1");
    expect(table).toHaveTextContent("비공개");
    expect(table).not.toHaveTextContent("999");
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });
});

describe("VerdictBadge", () => {
  it("판정 문구를 그대로 보여 준다", () => {
    render(
      <ul>
        <li>
          <VerdictBadge verdict="accepted" />
        </li>
        <li>
          <VerdictBadge verdict="timeout" />
        </li>
      </ul>,
    );
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "정답",
      "시간 초과",
    ]);
  });
});

describe("EditorialReveal", () => {
  it("풀지 않았으면 스포일러 경고를 보여 주고, 한 번 더 확인해야 펼친다", async () => {
    const user = userEvent.setup();
    const onOpenChange = jest.fn();
    render(<EditorialReveal editorial={sampleEditorial} onOpenChange={onOpenChange} />);
    expect(screen.getByText(/스포일러 주의/)).toBeVisible();
    expect(screen.queryByRole("heading", { name: "접근 방법" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "해설 보기" }));
    expect(screen.queryByRole("heading", { name: "접근 방법" })).not.toBeInTheDocument();
    const confirm = screen.getByRole("button", { name: "네, 해설을 봅니다" });
    expect(confirm).toHaveFocus();
    expect(confirm).toHaveAccessibleDescription(/스포일러 주의/);

    await user.click(screen.getByRole("button", { name: "아직 안 볼래요" }));
    expect(screen.getByRole("button", { name: "해설 보기" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "해설 보기" }));
    await user.click(screen.getByRole("button", { name: "네, 해설을 봅니다" }));
    expect(screen.getByRole("heading", { name: "접근 방법" })).toHaveFocus();
    for (const name of [
      "접근 방법",
      "핵심 아이디어",
      "시간·공간 복잡도",
      "흔한 실수",
      "모범 답안 · JavaScript",
    ]) {
      expect(screen.getByRole("heading", { name })).toBeVisible();
    }
    expect(screen.getByText("O(n)")).toBeVisible();
    expect(screen.getByRole("region", { name: "JavaScript 코드" })).toHaveTextContent(
      "function solution(lengths, k)",
    );
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await user.click(screen.getByRole("button", { name: "해설 접기" }));
    expect(screen.queryByRole("heading", { name: "접근 방법" })).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("정답을 맞혔으면 확인 없이 바로 펼친다", async () => {
    const user = userEvent.setup();
    render(<EditorialReveal editorial={sampleEditorial} solved />);
    await user.click(screen.getByRole("button", { name: "모범 답안 해설 펼치기" }));
    expect(screen.getByRole("heading", { name: "접근 방법" })).toHaveFocus();
  });

  it("흔한 실수와 복잡도 설명의 백틱 구간은 글자가 아니라 코드로 보여 준다", async () => {
    const user = userEvent.setup();
    render(
      <EditorialReveal
        solved
        editorial={{
          ...sampleEditorial,
          complexityNote: "`Map` 조회가 O(1)이라 한 번만 훑습니다.",
          pitfalls: ["개수만 세어 `([)]`를 통과시킵니다.", "짝이 없는 ` 하나는 그대로 둡니다."],
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "모범 답안 해설 펼치기" }));
    const [first, second] = screen
      .getAllByRole("listitem")
      .filter((item) => item.closest("ul")?.className.includes("pitfalls"));
    expect(first).toHaveTextContent("개수만 세어 ([)]를 통과시킵니다.");
    expect(first?.querySelector("code")).toHaveTextContent("([)]");
    // 짝이 맞지 않는 백틱은 글자 그대로 둔다.
    expect(second).toHaveTextContent("짝이 없는 ` 하나는 그대로 둡니다.");
    expect(second?.querySelector("code")).toBeNull();
    expect(screen.getByText("Map")).toHaveProperty("tagName", "CODE");
  });
});
