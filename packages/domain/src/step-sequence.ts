/** 해설 단계 진행 상태. 화면은 이 값만 보고 그린다. */
/** 단계는 제목만 있으면 된다(본문은 서버에서 미리 그린 React 요소일 수도 있다). */
export type RevealStep = { title: string };

export type RevealState<S extends RevealStep = RevealStep> = {
  /** 지금까지 펼친 단계 수 */
  revealed: number;
  total: number;
  /** 펼쳐진 단계(앞에서부터) */
  visible: readonly S[];
  /** 다음에 펼칠 단계. 모두 펼쳤으면 null */
  next: S | null;
  done: boolean;
};

/** 제너레이터에 보내는 명령: 다음 단계 펼치기 · 처음부터 다시 · 지정한 단계 수까지 펼치기 */
export type RevealCommand = "next" | "reset" | number;

function clamp(value: number, total: number): number {
  return Math.min(Math.max(Math.trunc(value), 0), total);
}

function snapshot<S extends RevealStep>(steps: readonly S[], revealed: number): RevealState<S> {
  return {
    revealed,
    total: steps.length,
    visible: steps.slice(0, revealed),
    next: steps[revealed] ?? null,
    done: revealed >= steps.length,
  };
}

/**
 * 단계별 해설을 한 단계씩 펼치는 흐름을 제너레이터로 표현한다.
 * `yield`가 현재 상태를 돌려주고, 다음 `next(명령)`이 들어오면 상태를 바꿔 다시 `yield`한다.
 * 한 번 펼친 단계는 접히지 않고, 되돌리기는 `"reset"`뿐이다(StepReveal의 규칙).
 */
export function* stepReveal<S extends RevealStep>(
  steps: readonly S[],
  initialRevealed = 0,
): Generator<RevealState<S>, never, RevealCommand | undefined> {
  let revealed = clamp(initialRevealed, steps.length);
  while (true) {
    const command: RevealCommand | undefined = yield snapshot(steps, revealed);
    if (command === "next") revealed = clamp(revealed + 1, steps.length);
    else if (command === "reset") revealed = 0;
    else if (typeof command === "number")
      revealed = clamp(Math.max(command, revealed), steps.length);
  }
}

/** 제너레이터를 화면 코드에서 쓰기 쉽게 감싼다. 첫 `yield`까지 미리 돌려 두고, 명령마다 새 상태를 돌려준다. */
export function createStepRevealer<S extends RevealStep>(steps: readonly S[], initialRevealed = 0) {
  const flow = stepReveal(steps, initialRevealed);
  let state = flow.next().value;
  const send = (command: RevealCommand) => {
    state = flow.next(command).value;
    return state;
  };
  return {
    get state(): RevealState<S> {
      return state;
    },
    advance: () => send("next"),
    reset: () => send("reset"),
    revealTo: (count: number) => send(count),
  };
}

export type StepRevealer<S extends RevealStep = RevealStep> = ReturnType<
  typeof createStepRevealer<S>
>;
