// 단계별 해설을 몇 단계까지 펼쳤는지 이 브라우저에 기억하는 컴포넌트입니다.
"use client";

import { StepReveal, type StepView } from "@unravel/ui";
import { writeNumber } from "@/shared/lib";
import { useStoredNumber } from "@/shared/lib/use-stored-number";

export function StepsPanel({ slug, steps }: { slug: string; steps: StepView[] }) {
  // 저장된 단계 수를 읽습니다. 읽기 전(서버 렌더링과 첫 그리기)에는 null입니다.
  const initial = useStoredNumber(`steps:${slug}`);
  return (
    <StepReveal
      // 저장된 값을 읽으면 key가 바뀌어 StepReveal이 그 단계 수로 새로 시작합니다.
      key={initial ?? "loading"}
      steps={steps}
      // 아직 모를 때는 0단계(모두 접힘)로 그립니다. 서버가 그린 화면과 같아야 어긋나지 않습니다.
      initialRevealed={initial ?? 0}
      // 단계를 펼칠 때마다 브라우저에 적어 둡니다.
      onRevealChange={(count) => writeNumber(`steps:${slug}`, count)}
    />
  );
}
