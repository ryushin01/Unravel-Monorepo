"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { pad2 } from "@/shared/lib";
import styles from "./attempt.module.scss";

function format(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

/** 남은 시간. 매초 바뀌는 숫자는 읽지 않고, 10분·5분·1분 남았을 때와 끝났을 때만 알린다. */
export function Countdown({ deadline, onExpire }: { deadline: string; onExpire?: () => void }) {
  const end = new Date(deadline).getTime();
  const [now, setNow] = useState<number | null>(null);
  const [announce, setAnnounce] = useState("");

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const left = now === null ? null : end - now;
  const expired = left !== null && left <= 0;

  // 부모가 넘긴 onExpire는 렌더링마다 새 함수일 수 있다. Effect Event로 감싸면 effect의 의존성에 넣지 않아도
  // 부를 때마다 가장 최근 함수를 쓴다.
  const expire = useEffectEvent(() => onExpire?.());

  // 끝난 순간에 한 번만 알린다(전에는 끝난 뒤에도 매초 다시 불렀다).
  useEffect(() => {
    if (!expired) return;
    setAnnounce("응시 시간이 끝났습니다.");
    expire();
  }, [expired]);

  useEffect(() => {
    if (left === null || left <= 0) return;
    const minutes = Math.ceil(left / 60_000);
    if ([10, 5, 1].includes(minutes) && left % 60_000 > 59_000) {
      setAnnounce(`${minutes}분 남았습니다.`);
    }
  }, [left]);

  return (
    <div className={styles.countdown}>
      <span className={styles.countLabel}>남은 시간</span>
      <span className={left !== null && left < 5 * 60_000 ? styles.countUrgent : styles.countValue}>
        {left === null ? "--:--" : format(left)}
      </span>
      <span role="status" className={styles.srOnly}>
        {announce}
      </span>
    </div>
  );
}
