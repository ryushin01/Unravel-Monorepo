// 남은 응시 시간을 보여 주는 타이머입니다. 시각은 브라우저마다 다르므로 클라이언트 컴포넌트입니다.
"use client";

// pad2는 "@/shared/lib" 목록이 아니라 @unravel/domain에서 바로 가져옵니다. 목록에는 쿠키·저장소 도우미(js-cookie)도 들어 있어,
// 브라우저에서 도는 이 파일이 목록을 가져오면 쓰지 않는 그 코드까지 이 화면의 번들에 실립니다(앱 코드는 패키지와 달리 "안 쓰는 모듈 빼기"가 되지 않습니다).
import { pad2 } from "@unravel/domain";
// useEffectEvent는 "effect 안에서 부르되, 의존성 목록에는 넣지 않아도 되는 함수"를 만드는 React 19.2의 훅입니다.
import { useEffect, useEffectEvent, useState } from "react";
import styles from "./attempt.module.scss";

// 밀리초를 "분:초"(한 시간이 넘으면 "시:분:초")로 적습니다.
function format(ms: number) {
  // 음수가 되지 않게 0으로 막고, 초 단위로 내림합니다.
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${pad2(m)}:${pad2(s)}`;
}

// 매초 바뀌는 숫자는 화면 읽기 프로그램이 읽지 않게 하고, 10분·5분·1분 남았을 때와 끝났을 때만 알립니다.
export function Countdown({ deadline, onExpire }: { deadline: string; onExpire?: () => void }) {
  // 마감 시각을 밀리초 숫자로 바꿉니다.
  const end = new Date(deadline).getTime();
  // 지금 시각입니다. 서버와 브라우저의 시각이 달라 처음에는 null로 두고(하이드레이션 어긋남 방지) 화면이 뜬 뒤 채웁니다.
  const [now, setNow] = useState<number | null>(null);
  // 화면 읽기 프로그램에 알릴 문구입니다.
  const [announce, setAnnounce] = useState("");

  // 1초마다 지금 시각을 새로 적습니다. 빈 배열([])이라 화면에 처음 나타날 때 한 번만 설치합니다.
  useEffect(() => {
    const tick = () => setNow(Date.now());
    // 1초를 기다리지 않고 바로 한 번 적습니다.
    tick();
    const timer = setInterval(tick, 1000);
    // 화면을 떠날 때 타이머를 멈춥니다. 멈추지 않으면 사라진 컴포넌트의 상태를 계속 바꾸려 합니다.
    return () => clearInterval(timer);
  }, []);

  // 남은 시간은 상태로 따로 두지 않고 계산합니다. 다른 값에서 구할 수 있는 것은 상태로 만들지 않는 것이 좋습니다.
  const left = now === null ? null : end - now;
  // 끝났는지 여부입니다. 한 번 true가 되면 계속 true라서, 아래 effect는 끝난 순간에 한 번만 실행됩니다.
  const expired = left !== null && left <= 0;

  // 부모가 넘긴 onExpire는 렌더링마다 새 함수일 수 있습니다. Effect Event로 감싸면 effect의 의존성에 넣지 않아도 부를 때마다 가장 최근 함수를 씁니다.
  const expire = useEffectEvent(() => onExpire?.());

  // 끝난 순간에 한 번만 알립니다. (전에는 남은 시간이 바뀔 때마다 실행되어, 끝난 뒤에도 매초 onExpire를 다시 불렀습니다.)
  useEffect(() => {
    if (!expired) return;
    setAnnounce("응시 시간이 끝났습니다.");
    expire();
  }, [expired]);

  // 10분·5분·1분이 남은 순간에 알립니다.
  useEffect(() => {
    if (left === null || left <= 0) return;
    // 남은 분을 올림합니다. 9분 30초는 "10분"입니다.
    const minutes = Math.ceil(left / 60_000);
    // 그 분의 첫 1초 동안만 알립니다(예: 10분 00초 ~ 9분 59초 사이). 나머지 59초 동안은 다시 알리지 않습니다.
    if ([10, 5, 1].includes(minutes) && left % 60_000 > 59_000) {
      setAnnounce(`${minutes}분 남았습니다.`);
    }
  }, [left]);

  return (
    <div className={styles.countdown}>
      <span className={styles.countLabel}>남은 시간</span>
      {/* 5분이 안 남으면 급한 색으로 바꿉니다. 색만 바뀌는 것이 아니라 위의 알림 문구로도 전해집니다. */}
      <span className={left !== null && left < 5 * 60_000 ? styles.countUrgent : styles.countValue}>
        {/* 시각을 아직 모르면 자리만 잡아 둡니다. */}
        {left === null ? "--:--" : format(left)}
      </span>
      {/* 눈에는 보이지 않고 화면 읽기 프로그램만 읽는 알림 자리입니다. 처음부터 그려 두어야 내용이 바뀔 때 읽어 줍니다. */}
      <span role="status" className="visuallyHidden">
        {announce}
      </span>
    </div>
  );
}
