// 문제 카드의 표지 그림입니다. 사진 대신 "엉킨 실"을 코드로 그립니다(직접 만든 생성 그림).
import type { Level } from "@unravel/domain";
import styles from "./problems.module.scss";

// 문제 주소 이름에서 늘 같은 수열을 만듭니다. 같은 문제는 언제 그려도 같은 그림이 됩니다.
function seeded(slug: string) {
  let state = 0;
  // 글자마다 코드 값을 섞어 시작값(씨앗)을 만듭니다. >>> 0 은 32비트 양의 정수로 맞춥니다.
  for (const ch of slug) state = (state * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    // 선형 합동법이라는 간단한 난수 공식입니다. 숫자 사이의 _는 읽기 쉽게 끊어 적는 표시일 뿐입니다.
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 4_294_967_296;
  };
}

// 난이도가 높을수록 실이 많이 엉키고, 짝수 난이도는 검은 판·홀수는 밝은 판으로 번갈아 둡니다.
export function ProblemCover({ slug, level }: { slug: string; level: Level }) {
  const random = seeded(slug);
  // 짝수 난이도인지입니다.
  const dark = level % 2 === 0;
  // 실 가닥을 난이도+2개 만듭니다. Array.from({ length: n }, 함수)는 n번 함수를 불러 배열을 만듭니다.
  const threads = Array.from({ length: 2 + level }, (_, i) => {
    // 왼쪽 끝과 오른쪽 끝의 높이, 그리고 가운데를 휘게 하는 두 조절점입니다.
    const y0 = 20 + random() * 60;
    const y1 = 20 + random() * 60;
    const c1 = [20 + random() * 60, random() * 100];
    const c2 = [20 + random() * 60, random() * 100];
    return {
      id: i,
      // SVG 경로 글자입니다. M은 시작점, C는 조절점 둘과 끝점으로 그리는 3차 베지어 곡선입니다.
      d: `M-5 ${y0.toFixed(1)}C${c1[0]?.toFixed(1)} ${c1[1]?.toFixed(1)} ${c2[0]?.toFixed(1)} ${c2[1]?.toFixed(1)} 165 ${y1.toFixed(1)}`,
      // 첫 가닥만 붉은 실로 그립니다.
      red: i === 0,
    };
  });
  // 매듭(작은 원)의 자리입니다.
  const knot = { x: 40 + random() * 80, y: 30 + random() * 40 };
  return (
    // 꾸밈 그림이라 aria-hidden으로 숨기고, focusable="false"로 옛 브라우저에서 Tab이 멈추지 않게 합니다.
    <svg
      className={`${styles.cover} ${dark ? styles.coverDark : styles.coverLight}`}
      // viewBox는 그림 안쪽의 좌표계이고, preserveAspectRatio의 slice는 카드 크기에 맞춰 잘라 채웁니다.
      viewBox="0 0 160 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {threads.map((thread) => (
        <path
          key={thread.id}
          d={thread.d}
          className={thread.red ? styles.threadRed : styles.thread}
          // 가닥마다 조금씩 늦게 그려지도록 움직임 시작을 늦춥니다.
          style={{ animationDelay: `${thread.id * 90}ms` }}
        />
      ))}
      <circle cx={knot.x} cy={knot.y} r="3.2" className={styles.knot} />
    </svg>
  );
}
