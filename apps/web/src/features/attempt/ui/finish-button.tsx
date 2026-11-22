"use client";

import { Button, StatusMessage } from "@unravel/ui";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { finishAttemptAction } from "../api/actions";
import styles from "./attempt.module.scss";

/** 두 번 확인한 뒤 응시를 마친다. 마치면 더 제출할 수 없다. */
export function FinishButton({ attemptId }: { attemptId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const confirmRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();

  const finish = () =>
    startTransition(async () => {
      const result = await finishAttemptAction(attemptId);
      if (!result.ok) setError(result.message);
      else router.refresh();
    });

  return (
    <div className={styles.finish}>
      {confirming ? (
        <>
          <p>마치면 더 이상 제출할 수 없습니다. 마칠까요?</p>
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
            requestAnimationFrame(() => confirmRef.current?.focus());
          }}
        >
          제출 마치기
        </Button>
      )}
      <StatusMessage tone="danger">{error}</StatusMessage>
    </div>
  );
}
