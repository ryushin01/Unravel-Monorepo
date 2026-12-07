// 첫 화면의 "여정"입니다. 9개의 장을 스크롤하면 배경(사건의 지평선)이 따라 움직이고, 장 이동 메뉴·계기판·진행 막대가 바뀝니다.
// 스크롤 위치와 시간을 다루므로 클라이언트 컴포넌트입니다.
"use client";

// pad2는 "@/shared/lib" 목록이 아니라 @unravel/domain에서 바로 가져옵니다. 목록에는 쿠키·저장소 도우미(js-cookie)도 들어 있어,
// 브라우저에서 도는 이 파일이 목록을 가져오면 쓰지 않는 그 코드까지 이 화면의 번들에 실립니다(앱 코드는 패키지와 달리 "안 쓰는 모듈 빼기"가 되지 않습니다).
import { pad2 } from "@unravel/domain";
import { buttonClass, HorizonScene } from "@unravel/ui";
import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import styles from "./landing.module.scss";

// 장 하나의 모양입니다.
export type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  complexity: string;
};

// 장 9개입니다. Event Horizon의 9장 구성을, 문제 하나를 풀어 가는 순서로 옮겼습니다.
// 컴포넌트 밖에 두면 다시 그릴 때마다 새로 만들지 않습니다.
export const chapters: Chapter[] = [
  {
    id: "threshold",
    title: "UNRAVEL",
    subtitle: "엉킨 실타래를 한 가닥씩",
    body: "알고리즘 문제를 브라우저에서 바로 풀고, 막히는 곳에서 단계별 해설을 한 장씩 펼칩니다.",
    complexity: "O(?)",
  },
  {
    id: "pull",
    title: "THE PULL",
    subtitle: "문제 읽기",
    body: "처음 만난 문제는 언제나 끌어당기는 힘이 있습니다. 입력과 출력, 제한을 한 줄씩 떼어 놓으면 매듭의 모양이 보입니다.",
    complexity: "O(n²)",
  },
  {
    id: "warp",
    title: "THE WARP",
    subtitle: "제한으로 모양 잡기",
    body: "입력이 커질수록 같은 코드도 다르게 휘어집니다. 제한 숫자는 어떤 풀이가 살아남는지 알려 주는 첫 단서입니다.",
    complexity: "O(n²)",
  },
  {
    id: "photon-ring",
    title: "THE PHOTON RING",
    subtitle: "작은 예로 따라가기",
    body: "빛이 고리를 돌듯, 작은 예 하나를 손으로 끝까지 따라가면 숨어 있던 규칙이 드러납니다.",
    complexity: "O(n)",
  },
  {
    id: "fall",
    title: "THE FALL",
    subtitle: "풀이 고르기",
    body: "스택, 투 포인터, 너비 우선 탐색, 이분 탐색. 매듭마다 맞는 도구가 있고, 해설은 왜 그 도구인지부터 말합니다.",
    complexity: "O(n log n)",
  },
  {
    id: "tangle",
    title: "THE TANGLE",
    subtitle: "막혔을 때 한 단계씩",
    body: "막힌 곳에서만 해설을 펼치세요. 한 단계를 보고 다시 스스로 이어 가면 정답까지 흐름이 끊기지 않습니다.",
    complexity: "O(n log n)",
  },
  {
    id: "time-dilation",
    title: "TIME DILATION",
    subtitle: "복잡도와 시간 제한",
    body: "10만 개 입력 앞에서 O(n²)은 시간이 늘어지듯 끝나지 않습니다. 채점기는 사례마다 2초를 넘기면 멈춥니다.",
    complexity: "O(log n)",
  },
  {
    id: "singularity",
    title: "SINGULARITY",
    subtitle: "한 점으로 모이는 결과",
    body: "격리된 브라우저 채점기가 사례별 통과 여부를 한 점으로 모아 보여 줍니다. 기업은 같은 문제로 코딩 테스트를 열 수 있습니다.",
    complexity: "O(1)",
  },
  {
    id: "what-remains",
    title: "WHAT REMAINS",
    subtitle: "풀어낸 뒤",
    body: "엉켰던 매듭이 풀리면 남는 것은 풀이의 모양입니다. 지금 바로 한 문제를 풀어 보거나, 코딩 테스트를 열어 보세요.",
    complexity: "O(1)",
  },
];

export function HorizonJourney({
  problemCount,
  acceptedRate,
  finale,
}: {
  // problemCount와 acceptedRate는 서버에서 계산해 넘겨준 값이고, finale는 마지막 장에 넣을 버튼들입니다.
  problemCount: number;
  acceptedRate: number | null;
  finale: ReactNode;
}) {
  // 스크롤 위치(몇 번째 화면까지 내려왔는지, 소수 포함)입니다. 배경이 매 장면 읽는 값이라 state가 아닌 ref에 둡니다.
  // state로 두면 스크롤할 때마다 화면 전체를 다시 그리게 됩니다.
  const position = useRef(0);
  // 지금 보이는 장의 순서입니다. 이 값이 바뀔 때만 화면을 다시 그립니다.
  const [active, setActive] = useState(0);
  // 머문 시간(초)입니다. 계기판의 "경과"에 씁니다.
  const [elapsed, setElapsed] = useState(0);
  // 브라우저에서 화면이 준비됐는지입니다. 준비된 뒤에만 등장 움직임을 시작하게 하는 표시로 씁니다.
  const [ready, setReady] = useState(false);

  // 화면이 뜬 뒤 한 번만 실행됩니다.
  useEffect(() => {
    setReady(true);
    let frame = 0;
    // 스크롤할 때마다 실행됩니다. 스크롤 이벤트는 아주 자주 오므로, 다음 화면을 그리기 직전에 한 번만 계산하도록 예약합니다.
    const onScroll = () => {
      // 아직 실행되지 않은 예약이 있으면 취소하고 새로 예약합니다.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // 스크롤한 거리를 화면 높이로 나누면 "몇 번째 화면인지"가 됩니다. 0으로 나누지 않도록 최소 1로 막습니다.
        const value = window.scrollY / Math.max(window.innerHeight, 1);
        position.current = value;
        // 반올림해 가장 가까운 장을 고르고, 0과 마지막 장 사이로 막습니다.
        setActive(Math.min(chapters.length - 1, Math.max(0, Math.round(value))));
      });
    };
    // 처음에도 한 번 불러, 새로 고쳤을 때의 스크롤 위치를 반영합니다.
    onScroll();
    // AbortController의 signal을 넘겨 두면 정리할 때 abort() 한 번으로 리스너가 떨어집니다.
    const listeners = new AbortController();
    // passive: true는 "이 리스너는 스크롤을 막지 않는다"는 약속입니다. 브라우저가 기다리지 않고 바로 스크롤해 부드럽습니다.
    window.addEventListener("scroll", onScroll, { passive: true, signal: listeners.signal });
    // 1초마다 지난 시간을 다시 계산합니다. 횟수를 세지 않고 시작 시각과의 차이로 구해, 탭이 잠들었다 깨어나도 값이 맞습니다.
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    // 화면을 떠날 때 리스너·예약·타이머를 모두 정리합니다.
    return () => {
      listeners.abort();
      cancelAnimationFrame(frame);
      clearInterval(timer);
    };
  }, []);

  // 지금 장입니다. 배열에서 꺼낸 값은 없을 수도 있어(noUncheckedIndexedAccess) 첫 장을 대신 씁니다.
  const current = chapters[active] ?? chapters[0];

  // 진행 막대의 길이입니다(0~1).
  const progress = chapters.length > 1 ? Math.min(1, active / (chapters.length - 1)) : 0;

  return (
    // data-ready는 CSS가 "이제 등장 움직임을 시작해도 된다"를 아는 표시입니다. undefined를 주면 속성 자체가 붙지 않습니다.
    <div className={styles.journey} data-ready={ready ? "true" : undefined}>
      {/* 배경 그림입니다. 꾸밈이라 화면 읽기 프로그램에는 숨깁니다. ref를 그대로 넘겨 배경이 스크롤 위치를 직접 읽게 합니다. */}
      <div className={styles.stage} aria-hidden="true">
        <HorizonScene positionRef={position} />
      </div>
      {/* 필름 입자 느낌의 얇은 무늬와 네 귀퉁이 장식입니다. */}
      <div className={styles.grain} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerTl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerTr}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBr}`} aria-hidden="true" />

      {/* 장마다 <section> 하나입니다. aria-labelledby로 제목과 연결해 "이름 있는 영역"이 됩니다. */}
      {chapters.map((chapter, index) => (
        <section
          key={chapter.id}
          id={`chapter-${chapter.id}`}
          className={styles.chapter}
          // 지금 보이는 장에만 data-active를 붙여 CSS가 글자를 나타나게 합니다.
          data-active={index === active ? "true" : undefined}
          aria-labelledby={`chapter-${chapter.id}-title`}
        >
          {/* 첫 장의 제목만 h1이고 나머지는 h2입니다. 화면의 h1은 하나여야 합니다. */}
          {index === 0 ? (
            <h1
              id={`chapter-${chapter.id}-title`}
              className={`${styles.title} ${styles.hero}`}
              lang="en"
            >
              {/* 눈에 보이는 큰 글자(UNRAVEL)는 숨기고, 화면 읽기 프로그램에는 뜻이 통하는 문장을 읽게 합니다. */}
              <span aria-hidden="true">{chapter.title}</span>
              <span className="visuallyHidden">Unravel: {chapter.subtitle}</span>
            </h1>
          ) : (
            <h2 id={`chapter-${chapter.id}-title`} className={styles.title} lang="en">
              {chapter.title}
            </h2>
          )}
          <p className={styles.body}>
            {/* visuallyHidden(전역 클래스)은 눈에는 보이지 않고 화면 읽기 프로그램만 읽는 글자입니다. "몇 장인지"를 먼저 알려 줍니다. */}
            <span className="visuallyHidden">
              {pad2(index)}장 {chapter.subtitle}.{" "}
            </span>
            {chapter.body}
          </p>
          {/* 첫 장에만 시작 버튼 두 개를 둡니다. */}
          {index === 0 ? (
            <div className={styles.cta}>
              {/* 같은 화면 안의 자리로 가는 것은 <a href="#…">, 다른 화면으로 가는 것은 <Link>입니다. */}
              <a
                href={`#chapter-${chapters[1]?.id}`}
                className={buttonClass({ variant: "primary" })}
              >
                여정 시작하기
              </a>
              <Link href="/problems" className={buttonClass()}>
                문제 둘러보기
              </Link>
            </div>
          ) : null}
          {/* 마지막 장에는 서버에서 넘겨받은 버튼들(finale)을 넣습니다. */}
          {index === chapters.length - 1 ? <div className={styles.finale}>{finale}</div> : null}
        </section>
      ))}

      {/* 오른쪽의 장 이동 메뉴입니다. */}
      <nav className={styles.chapterNav} aria-label="장 이동">
        <p className={styles.chapterName} aria-hidden="true">
          {current?.title}
        </p>
        <ol>
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <a
                href={`#chapter-${chapter.id}`}
                // aria-current="step"은 "여러 단계 가운데 지금 여기"라는 뜻입니다.
                aria-current={index === active ? "step" : undefined}
              >
                {/* 점 모양 링크라 글자가 보이지 않으므로, 화면 읽기 프로그램용 이름을 넣습니다. */}
                <span className="visuallyHidden">
                  {index}장 {chapter.subtitle}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* 계기판입니다. "이름 – 값" 묶음이라 <dl>을 씁니다. */}
      <dl className={styles.hud} aria-label="여정 계기판">
        <div>
          <dt>단계</dt>
          <dd>
            {pad2(active + 1)} / {pad2(chapters.length)}
          </dd>
        </div>
        <div>
          <dt>문제</dt>
          <dd className={styles.hudEmber}>{problemCount} 매듭</dd>
        </div>
        <div>
          <dt>정답률</dt>
          {/* 제출이 한 건도 없으면 정답률을 "—"로 보여 줍니다. */}
          <dd>{acceptedRate === null ? "—" : `${acceptedRate}%`}</dd>
        </div>
        <div>
          <dt>경과</dt>
          <dd>
            {/* 경과 시간을 분:초 두 자리로 보여 줍니다. */}
            {pad2(Math.floor(elapsed / 60))}:{pad2(elapsed % 60)}
          </dd>
        </div>
        <div>
          <dt>복잡도</dt>
          <dd>{current?.complexity}</dd>
        </div>
      </dl>

      {/* 아래의 진행 막대입니다. 계기판의 "단계"가 같은 정보를 글자로 전하므로 막대는 숨깁니다. */}
      <div className={styles.progress} aria-hidden="true">
        {/* 너비 대신 transform: scaleX로 길이를 바꿉니다. 배치를 다시 계산하지 않아 부드럽습니다. */}
        <span className={styles.progressFill} style={{ transform: `scaleX(${progress})` }} />
        {/* 첫 장과 마지막 장을 뺀 장마다 눈금을 찍습니다. */}
        {chapters.slice(1, -1).map((chapter, index) => (
          <span
            key={chapter.id}
            className={styles.progressTick}
            style={{ left: `${((index + 1) / (chapters.length - 1)) * 100}%` }}
          />
        ))}
      </div>

      {/* 첫 장에서만 보이는 "스크롤하여 시작" 안내입니다. 누르면 둘째 장으로 갑니다. */}
      <a
        href={`#chapter-${chapters[1]?.id}`}
        className={styles.scrollHint}
        data-hidden={active > 0 ? "true" : undefined}
      >
        <span className={styles.mouse} aria-hidden="true" />
        <span className={styles.hintText} aria-hidden="true">
          스크롤하여 시작
        </span>
        <span className="visuallyHidden">아래로 이어서 보기</span>
      </a>
    </div>
  );
}
