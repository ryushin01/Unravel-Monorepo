// 코딩 테스트 문제 고르기 칸: 찾기·난이도 거르기·순서 바꾸기·빼기·다섯 개 제한과 폼 값(출제 순서)을 확인합니다.

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Level, ProblemSummary } from "@unravel/domain";
import { problemSlugsFrom } from "../api/problem-order";
import { ProblemPicker } from "./problem-picker";

// 시험용 문제를 만듭니다. 화면에 쓰이는 칸만 의미가 있습니다.
function problem(slug: string, title: string, level: Level, tags: string[] = []): ProblemSummary {
  return {
    id: crypto.randomUUID(),
    slug,
    title,
    level,
    tags,
    summary: "",
    published: true,
    acceptedCount: 0,
    submissionCount: 0,
    updatedAt: "2026-12-08T00:00:00.000Z",
  };
}

const problems = [
  problem("a", "가 문제", 1, ["배열"]),
  problem("b", "나 문제", 1, ["문자열"]),
  problem("c", "다 문제", 2, ["그래프"]),
  problem("d", "라 문제", 3),
  problem("e", "마 문제", 4),
  problem("f", "바 문제", 5),
];
const levels = ([1, 2, 3, 4, 5] as const).map((level) => ({ level, label: `Lv.${level}` }));

// 폼 안에 그리고, 지금 폼이 보낼 문제 목록을 돌려주는 함수를 함께 돌려줍니다.
function setup() {
  const user = userEvent.setup();
  const { container } = render(
    <form>
      <ProblemPicker problems={problems} levels={levels} />
    </form>,
  );
  const form = container.querySelector("form");
  const sent = () => (form ? problemSlugsFrom(new FormData(form)) : []);
  return { user, sent };
}

describe("ProblemPicker", () => {
  it("고른 순서대로 보내고, 위로·아래로·빼기로 순서를 바꾼다", async () => {
    const { user, sent } = setup();
    await user.click(screen.getByRole("checkbox", { name: /가 문제/ }));
    await user.click(screen.getByRole("checkbox", { name: /다 문제/ }));
    expect(sent()).toEqual(["a", "c"]);

    await user.click(screen.getByRole("button", { name: "다 문제 위로" }));
    expect(sent()).toEqual(["c", "a"]);
    const picked = screen.getByRole("region", { name: "고른 문제 2/5" });
    expect(within(picked).getAllByRole("listitem")[0]).toHaveTextContent("다 문제");
    // 맨 위 항목은 더 올릴 수 없습니다.
    expect(screen.getByRole("button", { name: "다 문제 위로" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "다 문제 아래로" }));
    expect(sent()).toEqual(["a", "c"]);
    await user.click(screen.getByRole("button", { name: "가 문제 빼기" }));
    expect(sent()).toEqual(["c"]);
    expect(screen.getByRole("checkbox", { name: /가 문제/ })).not.toBeChecked();
  });

  it("제목·태그로 찾고 난이도로 거르며, 찾은 수를 알린다", async () => {
    const { user } = setup();
    await user.type(screen.getByRole("searchbox", { name: "문제 찾기" }), "문자열");
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("1문제를 찾았습니다.");

    await user.clear(screen.getByRole("searchbox", { name: "문제 찾기" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "난이도" }), "1");
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    // 난이도 묶음은 이름이 있는 묶음(fieldset)입니다.
    expect(screen.getByRole("group", { name: "Lv.1 · 2문제" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: /Lv\.2/ })).not.toBeInTheDocument();
  });

  it("다섯 개를 고르면 나머지 문제는 막고 안내한다", async () => {
    const { user, sent } = setup();
    for (const title of ["가", "나", "다", "라", "마"]) {
      await user.click(screen.getByRole("checkbox", { name: new RegExp(`${title} 문제`) }));
    }
    expect(sent()).toHaveLength(5);
    expect(screen.getByRole("checkbox", { name: /바 문제/ })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("5개를 모두 골랐습니다.");
  });

  it("순서 입력이 없으면(자바스크립트 준비 전) 체크박스 값을 쓰고, 겹친 값은 한 번만 보낸다", () => {
    const form = new FormData();
    form.append("problemSlugs", "a");
    form.append("problemSlugs", "a");
    form.append("problemSlugs", "b");
    expect(problemSlugsFrom(form)).toEqual(["a", "b"]);
  });
});
