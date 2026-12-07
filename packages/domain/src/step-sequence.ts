// 단계별 해설을 "한 단계씩 펼치는 흐름"을 다루는 순수 로직입니다. 화면(StepReveal)은 여기서 나온 상태만 보고 그립니다.
// 단계는 제목만 있으면 됩니다. 본문은 글자일 수도, 서버에서 미리 그린 React 요소일 수도 있어 여기서는 정하지 않습니다.
export type RevealStep = { title: string };

// 진행 상태입니다. <S extends RevealStep>은 "제목이 있는 어떤 단계 타입이든" 받는다는 뜻입니다(제네릭).
export type RevealState<S extends RevealStep = RevealStep> = {
  // 지금까지 펼친 단계 수입니다.
  revealed: number;
  total: number;
  // 펼쳐진 단계들입니다(앞에서부터).
  visible: readonly S[];
  // 다음에 펼칠 단계입니다. 모두 펼쳤으면 null입니다.
  next: S | null;
  done: boolean;
};

// 제너레이터에 보내는 명령입니다: 다음 단계 펼치기, 처음부터 다시, 지정한 단계 수까지 펼치기.
export type RevealCommand = "next" | "reset" | number;

// 값을 0 이상 total 이하의 정수로 맞춥니다.
function clamp(value: number, total: number): number {
  return Math.min(Math.max(Math.trunc(value), 0), total);
}

// 지금 단계 수로 상태 객체를 만듭니다.
function snapshot<S extends RevealStep>(steps: readonly S[], revealed: number): RevealState<S> {
  return {
    revealed,
    total: steps.length,
    visible: steps.slice(0, revealed),
    next: steps[revealed] ?? null,
    done: revealed >= steps.length,
  };
}

// 흐름을 제너레이터(function*)로 표현합니다. yield가 현재 상태를 내주고 멈췄다가, next(명령)이 들어오면 이어서 실행합니다.
// 한 번 펼친 단계는 접히지 않고, 되돌리기는 "reset"뿐입니다.
export function* stepReveal<S extends RevealStep>(
  steps: readonly S[],
  initialRevealed = 0,
): Generator<RevealState<S>, never, RevealCommand | undefined> {
  // 저장돼 있던 단계 수에서 시작합니다.
  let revealed = clamp(initialRevealed, steps.length);
  // 끝나지 않는 반복입니다. 명령이 올 때마다 한 바퀴 돕니다.
  while (true) {
    // 상태를 내주고 다음 명령을 기다립니다.
    const command: RevealCommand | undefined = yield snapshot(steps, revealed);
    if (command === "next") revealed = clamp(revealed + 1, steps.length);
    else if (command === "reset") revealed = 0;
    // 숫자가 오면 그 단계까지 펼칩니다. 이미 펼친 것보다 줄어들지는 않습니다.
    else if (typeof command === "number")
      revealed = clamp(Math.max(command, revealed), steps.length);
  }
}

// 제너레이터를 화면 코드에서 쓰기 쉽게 감쌉니다.
export function createStepRevealer<S extends RevealStep>(steps: readonly S[], initialRevealed = 0) {
  const flow = stepReveal(steps, initialRevealed);
  // 첫 yield까지 미리 돌려 처음 상태를 얻습니다.
  let state = flow.next().value;
  // 명령을 보내고 새 상태를 받습니다.
  const send = (command: RevealCommand) => {
    state = flow.next(command).value;
    return state;
  };
  return {
    // state를 속성처럼 읽을 수 있게 하는 getter입니다. 언제 읽어도 가장 최근 상태가 나옵니다.
    get state(): RevealState<S> {
      return state;
    },
    advance: () => send("next"),
    reset: () => send("reset"),
    revealTo: (count: number) => send(count),
  };
}

// createStepRevealer가 돌려주는 값의 타입입니다. 함수에서 타입을 뽑아 써서 따로 적지 않습니다.
export type StepRevealer<S extends RevealStep = RevealStep> = ReturnType<
  typeof createStepRevealer<S>
>;
