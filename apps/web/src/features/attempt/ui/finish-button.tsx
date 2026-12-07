// "제출 마치기" 버튼입니다. 되돌릴 수 없는 일이라 한 번 더 확인합니다.
"use client";

import { Button, StatusMessage } from "@unravel/ui";
import { useRouter } from "next/navigation";
// useTransition은 오래 걸리는 일을 하는 동안 "진행 중"(pending)인지 알려 줍니다.
import { useRef, useState, useTransition } from "react";
import { finishAttemptAction } from "../api/actions";
import styles from "./attempt.module.scss";

// 두 번 확인한 뒤 응시를 마칩니다. 마치면 더 제출할 수 없습니다.
export function FinishButton({ attemptId }: { attemptId: string }) {
  // 확인 단계인지 여부입니다.
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  // 확인 버튼을 가리키는 ref입니다. 확인 단계로 바뀌면 그 버튼으로 초점을 옮기는 데 씁니다.
  const confirmRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  // 응시를 마칩니다. startTransition 안에서 서버 액션을 부르면 끝날 때까지 pending이 true입니다.
  const finish = () =>
    startTransition(async () => {
      const result = await finishAttemptAction(attemptId);
      if (!result.ok) setError(result.message);
      // 성공하면 화면을 새로 받아 "마침" 상태로 그립니다.
      else router.refresh();
    });

  return (
    <div className={styles.finish}>
      {/* 확인 단계이면 경고 문구와 두 버튼을, 아니면 처음 버튼을 보여 줍니다. */}
      {confirming ? (
        <>
          <p>마치면 더 이상 제출할 수 없습니다. 마칠까요?</p>
          {/* React 19부터 ref는 보통 prop처럼 넘깁니다(forwardRef가 필요 없습니다). Button이 받은 ref를 <button>에 그대로 전합니다. */}
          <Button ref={confirmRef} variant="danger" onClick={finish} disabled={pending}>
            {pending ? "마치는 중" : "응시 마치기"}
          </Button>
          <Button variant="quiet" onClick={() => setConfirming(false)}>
            계속 풀기
          </Button>
        </>
      ) : (
        <Button
          onClick={() => {
            setConfirming(true);
            // 확인 버튼은 다음 렌더링에서야 화면에 생깁니다. 다음 화면 그리기 직전(requestAnimationFrame)에 초점을 옮깁니다.
            // 초점을 옮겨 주지 않으면 키보드 사용자는 방금 누른 버튼이 사라져 어디에 있는지 잃어버립니다.
            requestAnimationFrame(() => confirmRef.current?.focus());
          }}
        >
          제출 마치기
        </Button>
      )}
      {/* 오류 문구 자리입니다. 처음부터 그려 두고 내용만 바꿉니다. */}
      <StatusMessage tone="danger">{error}</StatusMessage>
    </div>
  );
}
