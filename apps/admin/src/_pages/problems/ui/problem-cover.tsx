import type { Level } from "@unravel/domain";
import styles from "./problems.module.scss";

/** 주소 이름에서 늘 같은 수열을 만든다(같은 문제는 늘 같은 그림). */
function seeded(slug: string) {
  let state = 0;
  for (const ch of slug) state = (state * 31 + ch.charCodeAt(0)) >>> 0;
  return () => {
    state = (state * 1_664_525 + 1_013_904_223) >>> 0;
    return state / 4_294_967_296;
  };
}

/**
 * 문제 카드의 표지 그림(직접 만든 생성 그림). 레퍼런스 카드의 사진 자리에 엉킨 실을 그린다.
 * 난이도가 높을수록 실이 많이 엉키고, 짝수 난이도는 검은 판·홀수는 밝은 판으로 번갈아 둔다.
 */
export function ProblemCover({ slug, level }: { slug: string; level: Level }) {
  const random = seeded(slug);
  const dark = level % 2 === 0;
  const threads = Array.from({ length: 2 + level }, (_, i) => {
    const y0 = 20 + random() * 60;
    const y1 = 20 + random() * 60;
    const c1 = [20 + random() * 60, random() * 100];
    const c2 = [20 + random() * 60, random() * 100];
    return {
      id: i,
      d: `M-5 ${y0.toFixed(1)}C${c1[0]?.toFixed(1)} ${c1[1]?.toFixed(1)} ${c2[0]?.toFixed(1)} ${c2[1]?.toFixed(1)} 165 ${y1.toFixed(1)}`,
      red: i === 0,
    };
  });
  const knot = { x: 40 + random() * 80, y: 30 + random() * 40 };
  return (
    <svg
      className={`${styles.cover} ${dark ? styles.coverDark : styles.coverLight}`}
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
          style={{ animationDelay: `${thread.id * 90}ms` }}
        />
      ))}
      <circle cx={knot.x} cy={knot.y} r="3.2" className={styles.knot} />
    </svg>
  );
}
