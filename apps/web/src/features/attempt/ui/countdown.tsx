"use client";

import { useEffect, useState } from "react";
import styles from "./attempt.module.scss";

function format(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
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

  useEffect(() => {
    if (left === null) return;
    const minutes = Math.ceil(left / 60_000);
    if (left <= 0) {
      setAnnounce("응시 시간이 끝났습니다.");
      onExpire?.();
    } else if ([10, 5, 1].includes(minutes) && left % 60_000 > 59_000) {
      setAnnounce(`${minutes}분 남았습니다.`);
    }
  }, [left, onExpire]);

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
