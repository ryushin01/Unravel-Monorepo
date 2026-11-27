"use client";

import { StepReveal, type StepView } from "@unravel/ui";
import { useEffect, useState } from "react";
import { readNumber, writeNumber } from "@/shared/lib";

/** 펼친 해설 단계 수를 이 브라우저에 기억한다. */
export function StepsPanel({ slug, steps }: { slug: string; steps: StepView[] }) {
  const [initial, setInitial] = useState<number | null>(null);
  useEffect(() => setInitial(readNumber(`steps:${slug}`)), [slug]);
  return (
    <StepReveal
      key={initial ?? "loading"}
      steps={steps}
      initialRevealed={initial ?? 0}
      onRevealChange={(count) => writeNumber(`steps:${slug}`, count)}
    />
  );
}
