import type { Step } from "./problem";
import { doc, p } from "./rich-text";
import { createStepRevealer, stepReveal } from "./step-sequence";

const steps: Step[] = [
  { title: "읽기", body: doc(p("첫 단계")) },
  { title: "설계", body: doc(p("둘째 단계")) },
  { title: "코드", body: doc(p("셋째 단계")) },
];

describe("해설 단계 제너레이터", () => {
  it("처음에는 아무 단계도 펼치지 않고, next 명령마다 한 단계씩 펼친다", () => {
    const flow = stepReveal(steps);
    expect(flow.next().value).toMatchObject({ revealed: 0, total: 3, next: steps[0], done: false });
    expect(flow.next("next").value).toMatchObject({ revealed: 1, next: steps[1] });
    expect(flow.next("next").value.visible).toEqual(steps.slice(0, 2));
    expect(flow.next("next").value).toMatchObject({ revealed: 3, next: null, done: true });
  });

  it("모두 펼친 뒤 next를 보내도 넘치지 않는다", () => {
    const flow = stepReveal(steps, 3);
    expect(flow.next().value.done).toBe(true);
    expect(flow.next("next").value.revealed).toBe(3);
  });

  it("처음 펼친 수는 0~전체 사이로 맞춘다(이전에 본 만큼 이어서)", () => {
    expect(stepReveal(steps, 2).next().value.revealed).toBe(2);
    expect(stepReveal(steps, 99).next().value.revealed).toBe(3);
    expect(stepReveal(steps, -4).next().value.revealed).toBe(0);
    expect(stepReveal(steps, 1.9).next().value.revealed).toBe(1);
  });

  it("reset은 처음부터 다시, 숫자 명령은 줄어들지 않는다", () => {
    const flow = stepReveal(steps, 2);
    flow.next();
    expect(flow.next(1).value.revealed).toBe(2);
    expect(flow.next(3).value.revealed).toBe(3);
    expect(flow.next("reset").value).toMatchObject({ revealed: 0, visible: [] });
  });

  it("해설이 없어도 멈추지 않고 모두 펼친 상태로 본다", () => {
    const flow = stepReveal([]);
    expect(flow.next().value).toMatchObject({ revealed: 0, total: 0, next: null, done: true });
    expect(flow.next("next").value.revealed).toBe(0);
  });

  it("createStepRevealer는 같은 흐름을 상태 객체로 돌려준다", () => {
    const revealer = createStepRevealer(steps);
    expect(revealer.state.revealed).toBe(0);
    expect(revealer.advance().revealed).toBe(1);
    expect(revealer.revealTo(3).done).toBe(true);
    expect(revealer.reset().visible).toEqual([]);
    expect(revealer.state.next).toBe(steps[0]);
  });
});
