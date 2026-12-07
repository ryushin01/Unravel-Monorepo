// 응시 화면의 브라우저 쪽입니다. 문제 탭, 남은 시간, 현재 점수, 제출 마치기, 풀이 편집기를 그립니다.
"use client";

// pad2는 "@/shared/lib" 목록이 아니라 @unravel/domain에서 바로 가져옵니다. 목록에는 쿠키·저장소 도우미(js-cookie)도 들어 있어,
// 브라우저에서 도는 이 파일이 목록을 가져오면 쓰지 않는 그 코드까지 이 화면의 번들에 실립니다(앱 코드는 패키지와 달리 "안 쓰는 모듈 빼기"가 되지 않습니다).
import { type AttemptView, pad2 } from "@unravel/domain";
import { LevelBadge, MarkdownView } from "@unravel/ui";
import { useRouter } from "next/navigation";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { Countdown, FinishButton } from "@/features/attempt";
import { SolveWorkspace } from "@/features/solve";
import styles from "./attempt.module.scss";

// statements는 서버에서 미리 그린 문제 설명입니다(문제 주소 이름 → React 요소).
export function AttemptWorkspace({
  view,
  statements,
}: {
  view: AttemptView;
  statements: Record<string, ReactNode>;
}) {
  // 지금 보고 있는 문제의 순서입니다(0부터).
  const [index, setIndex] = useState(0);
  // 시간이 다 됐는지입니다. Countdown이 알려 주면 true가 됩니다.
  const [expired, setExpired] = useState(false);
  // 탭 버튼들의 실제 DOM 요소를 담아 둡니다. 방향키로 옮길 때 초점을 주려면 요소가 필요합니다.
  // useRef의 값은 바뀌어도 화면을 다시 그리지 않습니다. "화면에 보이지 않는 메모"에 씁니다.
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();
  // 이미 마친 응시인지입니다. Boolean()은 값이 있으면 true, 없으면 false로 바꿉니다.
  const finished = Boolean(view.attempt.finishedAt);
  // 마쳤거나 시간이 다 됐으면 편집과 제출을 잠급니다.
  const locked = finished || expired;
  // noUncheckedIndexedAccess 설정 때문에 배열에서 꺼낸 값은 undefined일 수 있습니다. 아래에서 있는지 확인하고 씁니다.
  const problem = view.problems[index];

  // 탭 줄에서 키를 눌렀을 때입니다. WAI-ARIA 탭 패턴: 방향키로 옆 탭, Home·End로 처음·끝 탭으로 갑니다.
  const onKeyDown = (event: KeyboardEvent) => {
    const count = view.problems.length;
    // "어떤 키를 누르면 몇 번째 탭으로 가는지"를 표로 적습니다. if를 네 번 쓰는 것보다 한눈에 보입니다.
    const targets: Record<string, number> = {
      // % count는 끝에서 처음으로 돌아가게 합니다(마지막 탭에서 → 누르면 첫 탭).
      ArrowRight: (index + 1) % count,
      // 왼쪽은 음수가 되지 않도록 count를 더한 뒤 나머지를 구합니다.
      ArrowLeft: (index - 1 + count) % count,
      Home: 0,
      End: count - 1,
    };
    // 표에 없는 키(글자, Tab 등)는 건드리지 않습니다. Object.hasOwn은 "이 객체에 그 이름이 직접 있는지"를 봅니다.
    if (!Object.hasOwn(targets, event.key)) return;
    const next = targets[event.key] ?? index;
    // 방향키가 화면을 스크롤하는 기본 동작을 막습니다.
    event.preventDefault();
    // 선택을 바꾸고, 초점도 새 탭으로 옮깁니다. ?.는 요소가 없으면 아무 일도 하지 않습니다.
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className={styles.workspace}>
      <div className={styles.bar}>
        {/* 마친 응시에는 타이머 대신 결과 문구를 보여 줍니다. */}
        {finished ? (
          <p className={styles.done}>응시를 마쳤습니다. 점수 {view.attempt.score}점</p>
        ) : (
          // 시간이 0이 되면 Countdown이 onExpire를 한 번 부릅니다.
          <Countdown deadline={view.attempt.deadline} onExpire={() => setExpired(true)} />
        )}
        <p className={styles.score}>
          현재 점수 <strong>{view.attempt.score}</strong> / 100
        </p>
        {/* 잠기지 않았을 때만 "제출 마치기" 버튼을 보여 줍니다. */}
        {!locked ? <FinishButton attemptId={view.attempt.id} /> : null}
      </div>

      {/* role="tablist"는 "이 묶음은 탭 줄"이라는 뜻입니다. 키 입력은 묶음에서 한 번에 받습니다(버튼마다 붙이지 않습니다). */}
      <div role="tablist" aria-label="문제" className={styles.tabs} onKeyDown={onKeyDown}>
        {view.problems.map((p, i) => {
          // 이 문제의 가장 좋은 제출 결과입니다. 아직 제출하지 않았으면 undefined입니다.
          const best = view.best[p.slug];
          return (
            // 탭은 네이티브 <button>에 role="tab"을 붙여 만듭니다. Enter·Space로 눌리는 동작을 브라우저가 해 줍니다.
            <button
              key={p.slug}
              // ref에 함수를 주면 React가 요소를 만든 뒤 그 요소를 넘겨 부릅니다. 순서대로 배열에 담아 둡니다.
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${p.slug}`}
              // aria-selected로 선택된 탭을 알리고, aria-controls로 이 탭이 여는 패널을 가리킵니다.
              aria-selected={i === index}
              aria-controls={`panel-${p.slug}`}
              // 선택된 탭만 Tab 키로 멈춥니다(roving tabindex). 나머지 탭은 방향키로 갑니다.
              tabIndex={i === index ? 0 : -1}
              className={styles.tab}
              onClick={() => setIndex(i)}
            >
              {/* 01, 02처럼 두 자리로 맞춘 번호입니다. */}
              <span className={styles.tabNo}>{pad2(i + 1)}</span>
              {p.title}
              {/* 이 문제의 최고 결과(통과/전체)를 탭에 보여 줍니다. */}
              <span className={styles.tabBest}>
                {best ? `${best.passed}/${best.total}` : "미제출"}
              </span>
            </button>
          );
        })}
      </div>

      {/* 선택된 문제가 있을 때만 패널을 그립니다. */}
      {problem ? (
        <div
          // role="tabpanel"과 aria-labelledby로 "이 영역은 어느 탭의 내용인지"를 연결합니다.
          role="tabpanel"
          id={`panel-${problem.slug}`}
          aria-labelledby={`tab-${problem.slug}`}
          className={styles.panel}
        >
          {/* 왼쪽: 서버에서 미리 그린 문제 설명입니다. */}
          <section className={styles.statement} aria-label="문제 설명">
            <h2 className={styles.title}>{problem.title}</h2>
            <LevelBadge level={problem.level} />
            <MarkdownView>{statements[problem.slug]}</MarkdownView>
          </section>
          {/* 오른쪽: 풀이 편집기입니다. attemptId를 주면 제출이 이 응시의 점수로 기록됩니다. */}
          <SolveWorkspace
            slug={problem.slug}
            starterCode={problem.starterCode}
            examples={problem.examples}
            hiddenCount={problem.hiddenCount}
            timeLimitMs={problem.timeLimitMs}
            canSubmit
            loginHref="/login"
            attemptId={view.attempt.id}
            locked={locked}
            // 제출이 끝나면 서버 데이터를 다시 읽어(router.refresh) 점수와 탭의 최고 결과를 새로 고칩니다.
            onSubmitted={() => router.refresh()}
          />
        </div>
      ) : null}
    </div>
  );
}
